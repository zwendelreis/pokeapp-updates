import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_7.0.2.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='7e1a38b22d518a94ebcd16d2bb75c2fb7a740fcf0ad0eaf1e1c3309bbf3a48f7':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('7.0.3.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='352b87aab42e53f76936d9cba827468a877f0d035d561ca743471e25cfe2329d':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_7.0.3.apk').write_bytes(apk)
