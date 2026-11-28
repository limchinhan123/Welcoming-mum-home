import json,sys,glob,os
base='/cursor/stores/user/grok-bot/agents/53b6d66d-d430-40d6-ac2b-0fecbaf30507/assets/'
def load(path):
    t=open(path).read()
    i=t.index('{"audio_url"'); d,_=json.JSONDecoder().raw_decode(t[i:]); return d
if __name__=='__main__':
    for f in sys.argv[1:]:
        d=load(base+f+'.txt'); print(f,d['duration'],len(d.get('original_words',[])),len(d.get('original_characters',[])))
