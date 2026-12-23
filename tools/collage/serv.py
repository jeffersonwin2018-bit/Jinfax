"""Sirve render/ y recibe cuadros JPEG por POST /f?n=archivo -> ffmpeg. GET /fin?n= cierra."""
import http.server,subprocess,sys,os,urllib.parse as U
D=os.path.dirname(os.path.abspath(__file__)); P={}; ULT={}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D,**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def do_POST(s):
        q=dict(U.parse_qsl(U.urlparse(s.path).query)); b=s.rfile.read(int(s.headers['Content-Length'])); n=os.path.basename(q['n'])
        if s.path.startswith('/foto'): open(os.path.join(D,n),'wb').write(b)
        elif s.path.startswith('/fin'):
            p=P.pop(n,None); ULT.pop(n,None)
            if p: p.stdin.close(); p.wait()
            open(os.path.join(D,n+'.ok'),'w').write('ok')
        else:
            if n not in P or q.get('i')=='0' and ULT.get(n,-1)>0: ULT.pop(n,None); P[n]=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',os.path.join(D,n)],stdin=subprocess.PIPE)
            i=int(q.get('i',-1))
            if i<0 or i>ULT.get(n,-1): P[n].stdin.write(b); ULT[n]=i
        s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
http.server.ThreadingHTTPServer(('127.0.0.1',8792),H).serve_forever()
