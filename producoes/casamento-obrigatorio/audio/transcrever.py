import whisper,json,os
os.environ.setdefault("SSL_CERT_FILE","/root/.ccr/ca-bundle.crt")
m=whisper.load_model("medium")
r=m.transcribe("audio/narracao.mp3",language="pt",word_timestamps=True,condition_on_previous_text=False,initial_prompt="Nessa cidade, ninguém pode ficar solteiro depois dos 25 anos. Encontros às cegas. Aplicativo de namoro.")
w=[[round(x["start"],2),round(x["end"],2),x["word"].strip()] for s in r["segments"] for x in s["words"]]
json.dump(w,open("audio/whisper.json","w"),ensure_ascii=False)
for s in r["segments"]: print(round(s["start"],2),round(s["end"],2),s["text"])
