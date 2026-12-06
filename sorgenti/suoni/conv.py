import subprocess,os,re,json
exec(open('lib.py').read())
done={};LOOPISH=('fuoco-','acqua-','lava-','grotta-')
for e in L:
  for src,out in e['files']:
    if out in done:continue
    p='/tmp/snd/raw/'+src if os.path.exists('/tmp/snd/raw/'+src) else '/tmp/snd/fdraw/'+src
    o=f'/tmp/snd/out/{out}.ogg'
    trim='' if out.startswith(LOOPISH) else 'silenceremove=start_periods=1:start_threshold=-48dB,'
    r=subprocess.run(['ffmpeg','-v','info','-i',p,'-af',trim+'highpass=f=35,volumedetect','-f','null','-'],capture_output=True,text=True)
    m=re.search(r'max_volume: (-?[\d.]+) dB',r.stderr);mx=float(m.group(1));mn=float(re.search(r'mean_volume: (-?[\d.]+) dB',r.stderr).group(1))
    # il picco a -1 dB, ma i suoni pieni e forti scendono a una media di -20 (i sottofondi a -24): così tutti suonano più o meno uguali
    gain=min(-1.0-mx,(-24.0 if out.startswith(LOOPISH) else -20.0)-mn)
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af',trim+f'highpass=f=35,volume={gain:.2f}dB','-ac','1','-ar','44100','-c:a','libvorbis','-q:a','3',o],check=True)
    done[out]=1
print(len(done))
