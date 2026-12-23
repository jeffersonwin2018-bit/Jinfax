"""corre.py 'consulta' ... : abre cada consulta en Chrome sin ventana y espera el .ok"""
import subprocess,sys,os,time,tempfile,shutil,urllib.parse as U
D=os.path.dirname(os.path.abspath(__file__)); C=r'C:\Program Files\Google\Chrome\Application\chrome.exe'
lim=float(os.environ.get('LIM','110')); T=time.time()
for q in sys.argv[1:]:
    n=dict(U.parse_qsl(q))['n']; ok=os.path.join(D,n+'.ok'); er=os.path.join(D,'err.txt')
    for f in (ok,er):
        if os.path.exists(f): os.remove(f)
    d=tempfile.mkdtemp(); p=subprocess.Popen([C,'--headless=new','--no-first-run','--user-data-dir='+d,'--force_high_performance_gpu','--disable-gpu-watchdog','--window-size=400,300','--disable-background-timer-throttling','http://127.0.0.1:8791/index.html?'+q],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    t=time.time()
    while not os.path.exists(ok) and not os.path.exists(er) and time.time()-T<lim: time.sleep(.3)
    print(n, 'ERROR '+open(er).read()[:1500] if os.path.exists(er) else 'ok' if os.path.exists(ok) else 'TIEMPO', round(time.time()-t,1),'s',flush=True)
    p.terminate(); p.wait(); shutil.rmtree(d,ignore_errors=True)
