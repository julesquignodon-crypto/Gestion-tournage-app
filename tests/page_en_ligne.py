#!/usr/bin/env python3
"""Fabrique la page en ligne à partir de la version Mac : python3 page_en_ligne.py ../mac/index.html sortie.html
Seule différence : l'app Mac charge ses modules dans lib/, la page en ligne les prend sur jsDelivr."""
import sys
B='https://cdn.jsdelivr.net/npm/'
M={'lib/hyperformula.full.min.js':'hyperformula@2.7.1/dist/hyperformula.full.min.js','lib/jszip.min.js':'jszip@3.10.1/dist/jszip.min.js','lib/exceljs.min.js':'exceljs@4.4.0/dist/exceljs.min.js','lib/jspdf.umd.min.js':'jspdf@2.5.2/dist/jspdf.umd.min.js','lib/jspdf.plugin.autotable.min.js':'jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js','lib/pdf.min.js':'pdfjs-dist@3.11.174/build/pdf.min.js','lib/pdf.worker.min.js':'pdfjs-dist@3.11.174/build/pdf.worker.min.js'}
s=open(sys.argv[1],encoding='utf8').read()
for a,b in M.items(): s=s.replace("'"+a+"'","'"+B+b+"'")
assert "'lib/" not in s
open(sys.argv[2],'w',encoding='utf8').write(s)
