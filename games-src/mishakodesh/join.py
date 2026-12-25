s=open('src/play.js').read()
for i in '1234568970R':
    a='/*@x%s*/'%i;assert s.count(a)==1;s=s.replace(a,open('src/x%s.js'%i).read())
open('src/_main.js','w').write(s)
