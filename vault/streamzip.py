"""Stream a deterministic ZIP from trusted immutable sources without recompressing textures."""
import mmap
import struct
import zipfile
import zlib
from dataclasses import dataclass

LOCAL = struct.Struct("<I5H3I2H")
CENTRAL = struct.Struct("<I6H3I5H2I")
END = struct.Struct("<I4H2IH")
CHUNK = 256 * 1024


@dataclass(frozen=True, slots=True)
class Entry:
    buffer: object
    offset: int
    compressed: int
    size: int
    crc: int
    method: int

    @classmethod
    def literal(cls, data):
        compressor = zlib.compressobj(wbits=-15)
        encoded = compressor.compress(data) + compressor.flush()
        return cls(encoded, 0, len(encoded), len(data), zlib.crc32(data), 8)

    def read(self):
        data = self.buffer[self.offset:self.offset + self.compressed]
        return zlib.decompress(data, -15) if self.method == 8 else data


def runtime_name(name):
    if name.endswith("/") or "\\" in name or any(part in ("", ".", "..") for part in name.split("/")):
        return False
    return (name.startswith("assets/") and not name.endswith((".DS_Store", "Thumbs.db"))) or name in {
        "credits.txt", "terms&conditions.txt", "pack.mcmeta", "pack.png", "respackopts.json5",
        "athena_ctm.json", "fusion_ctm.json",
    }


def index_archive(path):
    result = {}
    with open(path, "rb") as handle, zipfile.ZipFile(handle) as archive:
        mapped = mmap.mmap(handle.fileno(), 0, access=mmap.ACCESS_READ)
        for info in archive.infolist():
            name = info.filename
            if not runtime_name(name):
                continue
            if info.compress_type not in (0, 8) or info.flag_bits & 1:
                raise ValueError(f"Unsupported source entry in {path.name}")
            nlen, extra = struct.unpack_from("<HH", mapped, info.header_offset + 26)
            start = info.header_offset + 30 + nlen + extra
            result[name] = Entry(mapped, start, info.compress_size, info.file_size, info.CRC, info.compress_type)
    return result


class Download:
    def __init__(self, files):
        self.records = []
        directory = bytearray()
        offset = 0
        for path, entry in files.items():
            name = path.encode("utf-8")
            fields = (20, 0x800, entry.method, 0, 33, entry.crc, entry.compressed, entry.size, len(name), 0)
            local = LOCAL.pack(0x04034B50, *fields) + name
            directory.extend(CENTRAL.pack(0x02014B50, 20, *fields, 0, 0, 0, 0, offset))
            directory.extend(name)
            self.records.append((local, entry))
            offset += len(local) + entry.compressed
        count = len(self.records)
        length = len(directory)
        if count >= 65535:
            directory.extend(struct.pack("<IQ2H2I4Q", 0x06064B50, 44, 45, 45, 0, 0, count, count, length, offset))
            directory.extend(struct.pack("<IIQI", 0x07064B50, 0, offset + length, 1))
        directory.extend(END.pack(0x06054B50, 0, 0, min(count, 65535), min(count, 65535), length, offset, 0))
        self.directory = directory
        self.size = offset + len(directory)

    def write(self, output):
        pending = bytearray()
        for header, entry in self.records:
            pending.extend(header)
            remaining = entry.compressed
            start = entry.offset
            while remaining:
                size = min(remaining, CHUNK - len(pending)) if len(pending) < CHUNK else 0
                pending.extend(entry.buffer[start:start + size])
                start += size
                remaining -= size
                if len(pending) >= CHUNK:
                    output.write(pending)
                    pending.clear()
        if pending:
            output.write(pending)
        output.write(self.directory)

