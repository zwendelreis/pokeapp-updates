import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_6.12.3.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='8127233ac552cd0dcb43956f35d93b028672b289fd310d6b368f9e02a1c40bfc':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('6.12.4.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='7a4b1fb8f897a8696e046f51c20fc3df3914d24fab7e6115dfa5003207dd9273':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_6.12.4.apk').write_bytes(apk)
