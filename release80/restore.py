import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_7.0.3.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='352b87aab42e53f76936d9cba827468a877f0d035d561ca743471e25cfe2329d':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('7.0.4.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='0113221fa16bf0e38ad228643a5605c6cc7d2f68cf18f9f20a24c8c85e12bde6':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_7.0.4.apk').write_bytes(apk)
