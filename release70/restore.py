import hashlib,pathlib,struct,zlib
base=pathlib.Path('Pokeapp_6.9.0.apk').read_bytes()
if hashlib.sha256(base).hexdigest()!='42eb379662aa86893541788c285823f720165d9635dd749139d8450bd4eae4dc':raise ValueError('Base incorreta')
patch=zlib.decompress(pathlib.Path(__file__).with_name('6.10.0.delta').read_bytes())
apk=bytearray();pos=0
while pos<len(patch):
 size,offset,length=struct.unpack_from('<III',patch,pos);pos+=12
 apk.extend(patch[pos:pos+size]);pos+=size
 apk.extend(base[offset:offset+length])
if hashlib.sha256(apk).hexdigest()!='dc16a6ce0762449f49ece89f64079ad4bf57dc4c70436dccef3352887f9a6b2c':raise ValueError('APK incorreto')
pathlib.Path('Pokeapp_6.10.0.apk').write_bytes(apk)
