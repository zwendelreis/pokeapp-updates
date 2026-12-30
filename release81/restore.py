import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_7.0.4.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='0113221fa16bf0e38ad228643a5605c6cc7d2f68cf18f9f20a24c8c85e12bde6':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('7.0.5.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='b81cde82dc7cf93a126378525da55f2a1327f1fdaa0b0f577ee099ecaa982981':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_7.0.5.apk').write_bytes(apk)
