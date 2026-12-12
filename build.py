# Build app/index.html (one file + fonts/) from src/.  Run: python build.py
import io, os
here = os.path.dirname(os.path.abspath(__file__))
r = lambda n: io.open(os.path.join(here, 'src', n), encoding='utf-8').read()
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Santa's Magical Christmas Wish</title>
<meta name="description" content="Decorate the Christmas tree with Santa, Ellie and Rudy, then send your wish up to the stars.">
<meta name="theme-color" content="#34447f">
<style>
{r('base.css')}
{r('ui.css')}
</style>
</head>
<body>
<main class="stage" data-view="town">
{r('scene.svg')}
{r('ui.html')}
</main>
<script>
{r('app.js').replace('/*LINES*/{}', r('lines.json').strip())}
</script>
</body>
</html>
"""
io.open(os.path.join(here, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
print('index.html', len(html), 'bytes')
