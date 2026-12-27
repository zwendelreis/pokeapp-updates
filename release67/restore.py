"""Recria o APK assinado de 6.7.0 usando o APK publicado de 6.3.0 e a diferença binária."""
import hashlib
import pathlib
import struct
import zlib

base = pathlib.Path('Pokeapp_6.3.0.apk').read_bytes()
if hashlib.sha256(base).hexdigest() != 'fce22730dece084deda7b30d0dee0ab6046f9cc548f4944233f79fe397d3a696':
    raise ValueError('APK inicial incorreto')
patch = zlib.decompress(pathlib.Path(__file__).with_name('6.7.0.delta').read_bytes())
apk = bytearray()
pos = 0
while pos < len(patch):
    size, offset, length = struct.unpack_from('<III', patch, pos)
    pos += 12
    apk.extend(patch[pos:pos+size])
    pos += size
    apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest() != '919e48905e7a9d33f87123d67bd3e1437b8bc607d9969a4573345f0ef7842be3':
    raise ValueError('Arquivo final incorreto')
pathlib.Path('Pokeapp_6.7.0.apk').write_bytes(apk)
