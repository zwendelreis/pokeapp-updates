"""Recria o APK assinado de 6.5.0 usando o APK publicado de 6.3.0 e a diferença binária."""
import hashlib
import pathlib
import struct
import zlib

base = pathlib.Path('Pokeapp_6.3.0.apk').read_bytes()
if hashlib.sha256(base).hexdigest() != 'fce22730dece084deda7b30d0dee0ab6046f9cc548f4944233f79fe397d3a696':
    raise ValueError('APK inicial incorreto')
patch = zlib.decompress(pathlib.Path('6.5.0.delta').read_bytes())
apk = bytearray()
pos = 0
while pos < len(patch):
    size, offset, length = struct.unpack_from('<III', patch, pos)
    pos += 12
    apk.extend(patch[pos:pos+size])
    pos += size
    apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest() != '2cfe04c9d3ee1f51bbd6dda4727a5011f4c23ca5ec418be51c94c3a42c7ee0df':
    raise ValueError('Arquivo final incorreto')
pathlib.Path('Pokeapp_6.5.0.apk').write_bytes(apk)
