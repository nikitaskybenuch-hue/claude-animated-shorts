import json, numpy as np, onnxruntime as ort, soundfile as sf, espeakng_loader
from phonemizer.backend import EspeakBackend
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
M='/tmp/hp/ru/vits-piper-ru_RU-ruslan-medium/'
cfg=json.load(open(M+'ru_RU-ruslan-medium.onnx.json')); pm=cfg['phoneme_id_map']; SR=cfg['audio']['sample_rate']
be=EspeakBackend('ru',preserve_punctuation=True,with_stress=True); sess=ort.InferenceSession(M+'ru_RU-ruslan-medium.onnx')
lines=[l.strip() for l in open('SCRIPT.md').read().split('## Voice-over')[1].strip().splitlines() if l.strip()]
LS=0.92
def synth(txt):
    ph=be.phonemize([txt])[0]; ids=[pm['^'][0]]
    for ch in ph:
        if ch in pm: ids+=[pm[ch][0],pm['_'][0]]
    ids.append(pm['$'][0])
    return sess.run(None,{'input':np.array([ids],dtype=np.int64),'input_lengths':np.array([len(ids)],dtype=np.int64),'scales':np.array([.6,LS,.7],dtype=np.float32)})[0].squeeze()
out=[];cues=[];t=0.0
for i,l in enumerate(lines):
    s=synth(l).astype(np.float32); d=len(s)/SR; gap=.3
    out+=[s,np.zeros(int(gap*SR),dtype=np.float32)]; cues.append({'i':i,'text':l,'start':round(t,3),'end':round(t+d,3)}); t+=d+gap
sf.write('voice/voice.wav',np.concatenate(out),SR); json.dump(cues,open('voice/cues.json','w'),indent=1)
print(t,[(c['start'],c['end']) for c in cues])
