import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_7.0.5.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='b81cde82dc7cf93a126378525da55f2a1327f1fdaa0b0f577ee099ecaa982981':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('7.0.6.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='8e225fb173fadaf55479f5bc90019d4836dcdcb4a33f20b8a24ccbae90146474':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_7.0.6.apk').write_bytes(apk)
