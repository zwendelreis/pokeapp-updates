"""Recria o APK assinado de 6.6.0 usando o APK publicado de 6.3.0 e a diferença binária."""
import hashlib
import pathlib
import struct
import zlib

base = pathlib.Path('Pokeapp_6.3.0.apk').read_bytes()
if hashlib.sha256(base).hexdigest() != 'fce22730dece084deda7b30d0dee0ab6046f9cc548f4944233f79fe397d3a696':
    raise ValueError('APK inicial incorreto')
patch = zlib.decompress(pathlib.Path(__file__).with_name('6.6.0.delta').read_bytes())
apk = bytearray()
pos = 0
while pos < len(patch):
    size, offset, length = struct.unpack_from('<III', patch, pos)
    pos += 12
    apk.extend(patch[pos:pos+size])
    pos += size
    apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest() != '63fb11a4bd92a73eacb66658f7a0a5bebcfa4b21fbda309e777bf1f6f2f9891c':
    raise ValueError('Arquivo final incorreto')
pathlib.Path('Pokeapp_6.6.0.apk').write_bytes(apk)
