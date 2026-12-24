import base64,pathlib,os
os.chdir(pathlib.Path(__file__).resolve().parent)
def read(name):
 return pathlib.Path(name).read_text()
html=read('layout.html')
src='\n'.join(read(n+'.js') for n in read('sources.txt').split()+['hud'])
src=src.replace('__PIP__',base64.b64encode(pathlib.Path('Pip.glb').read_bytes()).decode())
html=html.replace('/*GAME*/',src)
for f in ['nunito','fraunces']:
 html=html.replace('__'+f.upper()+'__',read(f+'.b64'))
 html+='\n<!-- '+read(f+'-OFL.txt').replace('--','—')+' -->'
pathlib.Path('../docs').mkdir(exist_ok=True)
html=html.replace('__AMBIENCE__','media/mountain-breeze.mp3')
pathlib.Path('../docs/shenandoah.html').write_text(html,encoding='utf-8')
