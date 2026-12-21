#!/usr/bin/env python3
"""Tutte le prove dell'app:  python3 sorgenti/prove/prove.py [parte del nome…]   (serve: pip install playwright, e Chrome)"""
import asyncio, glob, importlib, os, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import Esito


async def main(filtri):
    ko, n, t0 = [], 0, time.time()
    for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prova_*.py'))):
        mod = importlib.import_module(os.path.basename(f)[:-3])
        for p in mod.PROVE:
            nome = mod.__name__[6:] + '.' + p.__name__
            if filtri and not any(x in nome for x in filtri): continue
            e = Esito(nome); t1 = time.time(); print('•', nome, flush=True)
            try: await asyncio.wait_for(p(e), 240)
            except Exception as x:
                e.ko.append('interrotta: ' + str(x).split('\n')[0]); print('   ✗', e.ko[-1]); os.environ.get('DETTAGLI') and traceback.print_exc()
            n += e.n; ko += [nome + ': ' + k for k in e.ko]; print('   %d controlli, %.0f s' % (e.n, time.time() - t1), flush=True)
    print('\n%s · %d controlli in %.0f s' % ('TUTTO A POSTO' if not ko else str(len(ko)) + ' PROBLEMI', n, time.time() - t0)); return 1 if ko else 0

if __name__ == '__main__': sys.exit(asyncio.run(main(sys.argv[1:])))
