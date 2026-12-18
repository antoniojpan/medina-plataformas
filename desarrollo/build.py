from pathlib import Path
import subprocess

raiz = Path(__file__).resolve().parent
subprocess.run(
    ['node_modules/.bin/esbuild', 'main.js', '--bundle', '--minify', '--outfile=game.js'],
    check=True,
    cwd=raiz,
)
plantilla = (raiz / 'page.html').read_text(encoding='utf-8')
juego = (raiz / 'game.js').read_text(encoding='utf-8').replace('</script', '<\\/script')
assert plantilla.count('GAME_SCRIPT') == 1
salida = plantilla.replace('GAME_SCRIPT', juego)
assert salida.count('</script>') == 1
(raiz.parent / 'index.html').write_text(salida, encoding='utf-8')
(raiz.parent / 'MedinaPlataformas.html').write_text(salida, encoding='utf-8')
print(f'Compilado: {len(salida) / 1024:.1f} KiB en index.html y MedinaPlataformas.html')
