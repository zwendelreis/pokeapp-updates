import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_6.11.0.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='16b5f84f8147325cee373e6877b75c2e313c93d302c2618e8c463cb89999508c':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('6.12.0.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='3cfd096f98a64a16efd5478806487a6c7b36ff727d15ebdff1e0c2371ac10210':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_6.12.0.apk').write_bytes(apk)
