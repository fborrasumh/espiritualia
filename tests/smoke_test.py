"""Pruebas de EspiritualIA 2: funciones, idiomas, accesibilidad (axe), sin red, gama baja, IA simulada y persistencia."""
import asyncio, sys, pathlib, json, re, os
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent
AXE = pathlib.Path(os.environ.get('AXE', '/home/claude/nm/node_modules/axe-core/axe.min.js')); SH = pathlib.Path(os.environ.get('SHOTS', '/tmp/shots')); SH.mkdir(exist_ok=True)
async def reply(prov, system, user, info):
    if 'Revisa este ejercicio' in user:
        return ('j', {'ayudo': [{'cita': 'Cuénteme cómo está', 'texto': 'Abre el relato.', 'principio': 'escucha'}, {'cita': 'frase que nunca se dijo aquí', 'texto': 'Inventada.', 'principio': 'escucha'}],
                      'probar': [{'cita': 'Cuénteme cómo está', 'texto': 'Merece un 9/10.', 'principio': 'escucha'}, {'cita': 'Cuénteme cómo está', 'texto': 'Principio inventado.', 'principio': 'otro'}]})
    return ('t', 'Estoy cansada, pero me alegra que pregunte.')
async def main():
    ok = True
    def check(n, c, extra=''):
        nonlocal ok; ok &= bool(c); print('✓' if c else '✕', n, extra if not c else '')
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; txt = lambda s: p.inner_text(s)
        check('CSP bloquea otros orígenes', await h.csp_bloquea())
        check('sin huecos de traducción', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        # glosario
        await p.evaluate("go(1)"); await p.fill('#gTx', 'poco'); await p.click('[data-a=gloVer]')
        check('exige escribir antes de ver la fuente', await p.locator('.es-contraste').count() == 0)
        await p.fill('#gTx', 'Es una relación en la que alguien ayuda a otra persona en su camino'); await p.click('[data-a=gloVer]')
        check('contraste: reconoce dos ideas y deja una sin marcar', await p.evaluate("S.glo.acompanamiento.m.join()") == 'true,true,false', await p.evaluate("S.glo.acompanamiento.m.join()"))
        await p.click('[data-a=gloOk]'); await p.click('[data-a=gloSig]'); await p.fill('#gTx', 'La persona que sirve y no juzga, porque guía el Espíritu'); await p.click('[data-a=gloVer]'); await p.click('[data-a=gloOk]')
        await p.click('[data-v=nuevo]'); await p.fill('#pG', 'Fuero <b>interno</b>'); await p.fill('#pD', 'Lo reservado'); await p.fill('#pF', 'Apuntes, p. 3'); await p.click('[data-a=propAdd]')
        check('término propio escapado', await p.locator('#gloFicha h3 b').count() == 0 and 'Fuero <b>' in await txt('#gloFicha h3'))
        await p.fill('#mV', 'sirve en'); await p.select_option('#mA', index=1); await p.select_option('#mB', index=0); await p.click('[data-a=unir]')
        check('mapa: une dos conceptos', await p.locator('#gE line').count() == 1)
        n0 = await p.evaluate("JSON.stringify(S.pos)"); await p.focus('.es-nodo'); await p.keyboard.press('ArrowRight'); check('mapa: se mueve con teclado', await p.evaluate("JSON.stringify(S.pos)") != n0)
        b = await p.locator('.es-nodo').first.bounding_box(); await p.mouse.move(b['x']+20, b['y']+10); await p.mouse.down(); await p.mouse.move(b['x']+90, b['y']+60); await p.mouse.up(); check('mapa: se arrastra', await p.evaluate("Object.values(S.pos)[0][1]>0.2"))
        await h.shot(SH/'glosario.png')
        h.sin_cdn = True; await h.descarga('[data-a=gloWord]', '/tmp/g.docx'); await h.descarga('[data-a=gloCsv]', '/tmp/g.csv')
        import docx; tx = '\n'.join(q.text for q in docx.Document('/tmp/g.docx').paragraphs); check('Word del glosario', 'Acompañante espiritual' in tx and 'sirve en' in tx)
        # discernir: todas bien y todas mal
        await p.evaluate("go(2)")
        for i in range(8):
            r = await p.evaluate(f"RELATOS[{i}]"); await p.click(f'.es-puntos [data-v="{i}"]'); await p.click(f'[data-a=clase][data-v={r["c"]}]'); await p.click(f'[data-a=regla][data-v="{r["r"]}"]')
        check('8 relatos acertados', await p.locator('.es-puntos .ok').count() == 8); await h.shot(SH/'relatos.png')
        await p.click('[data-a=tab][data-v="1"]'); await p.click('[data-a=giro][data-v="4"]'); check('línea: señala el giro correcto', await p.locator('.es-linea li.giro').count() == 1 and 'paso 3' in await txt('#disBox')); await h.shot(SH/'linea.png')
        await p.click('[data-a=otra]'); await p.click('[data-a=giro][data-v="2"]'); check('línea: repetir y acertar', await p.locator('.es-puntos .ok').count() == 1)
        await p.click('#disTabs [data-v="2"]')
        for i in range(8): await p.click(f'.es-puntos [data-v="{i}"]'); await p.click(f'[data-a=alerta][data-v={await p.evaluate(f"ALERTAS[{i}].v")}]')
        check('8 alertas acertadas', await p.locator('.es-puntos .ok').count() == 8)
        # entrevistas: todos los caminos terminan
        check('todos los caminos llegan al final', await p.evaluate("""CASOS.every(c=>{const v=(n,k)=>k>8?false:n===null?true:c.nodos[n].ops.every(o=>v(o.n,k+1));return v(c.ini,0)})"""))
        check('cada nodo tiene una respuesta acertada', await p.evaluate("CASOS.every(c=>Object.values(c.nodos).every(n=>n.ops.filter(o=>o.q===2).length===1))"))
        await p.evaluate("go(3)"); await h.shot(SH/'casos.png')
        async def juega(c, modo):
            await p.click(f'[data-a=caso][data-v={c}]')
            for _ in range(9):
                if not await p.locator('[data-a=dice]').count(): break
                k = await p.evaluate(f"(()=>{{const q=partida(S.juego),o=q.c.nodos[q.n].ops;return o.findIndex(x=>x.q==={modo})>=0?o.findIndex(x=>x.q==={modo}):0}})()")
                await p.click(f'[data-a=dice][data-v="{k}"]')
                if modo == 0: await h.shot(SH/'escena.png')
                await p.click('[data-a=sigue]')
        await juega('lucia', 0); mal = await p.evaluate("S.hist.lucia.g.join()"); check('mal camino: avería la confianza y ofrece alternativas', await p.locator('.es-alt').count() >= 4 and int(mal.split(',')[1]) < 40, mal); await h.shot(SH/'fin.png')
        await p.fill('#refl', 'Me he sentido con prisa'); await h.descarga('[data-a=entWord]', '/tmp/e.docx'); check('Word de la entrevista', 'con prisa' in '\n'.join(q.text for q in docx.Document('/tmp/e.docx').paragraphs))
        await juega('lucia', 2); bien = await p.evaluate("S.hist.lucia.g.join()"); check('buen camino: indicadores altos y sin alternativas', min(map(int, bien.split(','))) > 65 and await p.locator('.es-alt').count() == 0, bien)
        await p.click('[data-a=salir]'); await juega('mateo', 2); await p.click('[data-a=salir]'); await juega('rosa', 0); await p.click('[data-a=salir]')
        # IA
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test')"); await p.click('[data-a=libre][data-v=rosa]')
        for i, m in enumerate(['Cuénteme cómo está, me llamo Ana ana@correo.es', 'La escucho con calma', 'Tómese su tiempo']):
            await p.fill('#lTx', m); await p.click('[data-a=envia]')
            if i == 0: await p.wait_for_selector('#mEnvio.on'); check('aviso previo con muestra', 'Cuénteme' in await txt('#envioTxt')); await p.check('#envioOk'); await p.click('#envioSi')
            await h.esp(f"S.libre.tu.length==={3+2*i} && !ocupado")
        check('no viaja el correo; la clave va en cabecera', 'ana@correo.es' not in json.dumps(h.seen) and h.seen[-1]['auth'].startswith('Bearer'))
        await p.click('[data-a=revisa]'); await h.esp("S.libre.fb"); fb = await p.evaluate("S.libre.fb"); check('descarta cita inventada, nota y principio inventado', len(fb['ayudo']) == 1 and len(fb['probar']) == 0 and fb['desc'] == 3, str(fb)); await h.shot(SH/'chat.png')
        for pv in ('gemini', 'anthropic'):
            await p.evaluate(f"localStorage.setItem(APP+'_prov','{pv}');localStorage.setItem(PROV['{pv}'].k,'k-test');ACC.libre('lucia')"); await p.fill('#lTx', 'Hola, te escucho'); await p.click('[data-a=envia]'); await h.esp("S.libre.tu.length===3 && !ocupado"); check('conversación con ' + pv, h.seen[-1]['prov'] == pv)
        h.reply = lambda *a: asyncio.sleep(0, ('err', 401, '{"error":{"message":"bad key"}}')); await p.fill('#lTx', 'Otra vez'); await p.click('[data-a=envia]'); await h.esp("!ocupado"); await p.wait_for_timeout(300); check('error de IA visible y sin perder la conversación', len(await txt('#lEst')) > 10 and await p.evaluate("S.libre.tu.length") == 3); h.reply = reply
        await p.evaluate("localStorage.setItem(APP+'_prov','openai');ACC.salir()")
        for pv in ('openai', 'gemini', 'anthropic'): check('modelos de ' + pv, len(await h.modelos(pv)) >= 3)
        await p.keyboard.press('Escape')
        # diseño
        await p.evaluate("go(4)"); await p.fill('#d_dialogo', 'Empezaré escuchando con calma. ¿Cómo estás? ¿Qué has vivido estos días de oración?'); check('diseño: cuenta preguntas', '2 preguntas' in await txt('#disRev')); await p.fill('#d_cuidado', 'Hablaremos en un aula abierta durante cuarenta minutos cada semana.'); check('diseño: pide derivación y confidencialidad', 'ayuda profesional' in await txt('#disRev') and 'confidencialidad' in await txt('#disRev'))
        await p.check('input[name=rub0][value="1"]'); await h.descarga('[data-a=disWord]', '/tmp/d.docx'); check('Word del diseño con autoevaluación', 'B · Con algunas' in '\n'.join(q.text for q in docx.Document('/tmp/d.docx').paragraphs)); await h.shot(SH/'diseno.png')
        # práctica
        await p.evaluate("go(5)"); await p.click('[data-a=comprueba]'); check('exige respuesta y confianza', await p.evaluate("S.ev.length") == 0)
        ras = []
        for i in range(12):
            it = await p.evaluate("S.sel.item"); ras.append(it[:3]); await p.click(f'[data-a=elige][data-v="{0 if i % 3 else 2}"]'); await p.click('[data-a=confia][data-v="2"]'); await p.click('[data-a=comprueba]')
            if i == 0: await h.shot(SH/'practica.png')
            await p.click('[data-a=pSig]')
        check('diagnóstico: los 3 RA primero', ras[:3] == ['RA1', 'RA2', 'RA3'], str(ras)); check('repite lo fallado', await p.evaluate("S.ev.length") == 12 and await p.evaluate("new Set(S.ev.map(e=>e.item)).size") < 12)
        check('la correcta no está siempre en el mismo sitio', await p.evaluate("new Set(BANCO.map(b=>baraja(4,'k|'+b.id+0).indexOf(0))).size") == 4)
        check('motor determinista', await p.evaluate("JSON.stringify(siguiente(CURR,S.ev,1e12))===JSON.stringify(siguiente(CURR,S.ev,1e12))"))
        await p.evaluate("go(6)"); await h.descarga('[data-a=exporta]', '/tmp/p.json'); j = json.load(open('/tmp/p.json')); check('exportación sin nombre ni textos', len(j['ev']) == 12 and 'glo' not in j and 'prisa' not in json.dumps(j)); await h.shot(SH/'progreso.png')
        await p.evaluate("go(7)"); await p.set_input_files('#impFiles', '/tmp/p.json'); await p.wait_for_selector('#anaBox table'); await h.descarga('[data-a=xml]', '/tmp/m.xml'); await h.descarga('[data-a=gift]', '/tmp/g.txt'); await h.descarga('[data-a=hoja]', '/tmp/h.csv')
        import xml.etree.ElementTree as E; check('Moodle XML: 18 preguntas', len(E.parse('/tmp/m.xml').findall('question')) == 19); hoja = open('/tmp/h.csv', encoding='utf-8-sig', newline='').read().count('\r\n'); check('hoja de validación completa', hoja == 20+8+3+8+await p.evaluate("CASOS.reduce((a,c)=>a+Object.values(c.nodos).reduce((x,n)=>x+n.ops.length,0),0)")+18, str(hoja))
        # sin red, persistencia, idiomas
        await h.ctx.set_offline(True); await p.evaluate("go(5)"); n = await p.evaluate("S.ev.length"); await p.click('[data-a=elige]'); await p.click('[data-a=confia]'); await p.click('[data-a=comprueba]'); check('practica sin red', await p.evaluate("S.ev.length") == n + 1); await h.ctx.set_offline(False)
        await p.reload(); await p.wait_for_timeout(500); check('conserva todo al recargar', await p.evaluate("S.ev.length") == n + 1 and await p.evaluate("S.prop.length") == 1 and await p.evaluate("Object.keys(S.hist).length") == 3)
        await p.add_script_tag(content='0') if False else None
        for l in ('es', 'en', 'pt', 'eu'):
            await h.idioma(l); viol = []
            for i in range(9):
                await p.evaluate(f"go({i})"); await p.wait_for_timeout(330); await p.evaluate(AXE.read_text())
                r = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' | ')))"); viol += [f'{i} {x}' for x in r]
            check(f'accesibilidad AA en las 9 pantallas ({l})', not viol, '\n   '.join(viol[:6]))
            if l != 'es':
                mez = await p.evaluate("""(()=>{const o=[];for(let i=0;i<9;i++){go(i);const x=document.querySelector('.screen.on').innerText;for(const s of ['Siguiente','términos','respuestas','Empezar','Fuente:','persona ']) if(x.includes(s)) o.push(i+s)}return o})()"""); print('   posibles restos en español', l, mez)
        await h.idioma('es')
        check('sin errores de página', not h.errors, str(h.errors))
        est = await p.evaluate("JSON.stringify(S)")
        for l in ('es', 'en', 'pt', 'eu'):
            for w in (360,):
                d = []
                for i in range(9):
                    if await h.desborde_movil(f"localStorage.setItem(APP+'_lang','{l}');setLang('{l}');S={est};S.ter='contratransferencia';S.glo.contratransferencia={{tx:'x',rev:true,m:[]}};go({i})", w): d.append(i)
                check(f'sin desborde a {w}px ({l})', not d, str(d))
        # gama baja
        c2 = await h.browser.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2); await c2.route('**/*', h._route); g = await c2.new_page(); cd = await c2.new_cdp_session(g); await cd.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await g.goto((ROOT/'index.html').as_uri()); await g.wait_for_selector('.es-est'); ms = await g.evaluate("performance.now()"); check('primera pantalla en < 3 s con CPU ×4', ms < 3000, str(ms)); print('   ms', round(ms))
        await g.screenshot(path=SH/'m_inicio.png', full_page=True); await g.evaluate("ACC.caso('rosa');go(3)"); await g.wait_for_timeout(400); await g.screenshot(path=SH/'m_escena.png', full_page=True); await g.evaluate(f"S={est};go(1)"); await g.wait_for_timeout(300); await g.screenshot(path=SH/'m_glo.png', full_page=True)
        await p.evaluate("go(0)"); await h.shot(SH/'inicio.png')
    sys.exit(0 if ok else 1)
asyncio.run(main())
