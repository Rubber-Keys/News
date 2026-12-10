#!/usr/bin/env python3
"""Generate all 54 ZX Spectrum-themed seasonal SVG decorations."""

SPECTRUM = {
    'black': '#000000',
    'blue': '#0000D7', 'blue_bright': '#0000FF',
    'red': '#D70000', 'red_bright': '#FF0000',
    'magenta': '#D700D7', 'magenta_bright': '#FF00FF',
    'green': '#00D700', 'green_bright': '#00FF00',
    'cyan': '#00D7D7', 'cyan_bright': '#00FFFF',
    'yellow': '#D7D700', 'yellow_bright': '#FFFF00',
    'white': '#D7D7D7', 'white_bright': '#FFFFFF',
}

RAINBOW = [SPECTRUM['red_bright'], SPECTRUM['magenta_bright'], SPECTRUM['blue_bright'],
           SPECTRUM['cyan_bright'], SPECTRUM['green_bright'], SPECTRUM['yellow_bright']]

def svg(viewBox, shapes):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewBox}" fill="none" aria-hidden="true" shape-rendering="crispEdges">\n' + '\n'.join(shapes) + '\n</svg>'

def rect(x, y, w, h, fill): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>'
def path(d, **a): return f'<path d="{d}" ' + ' '.join(f'{k}="{v}"' for k,v in a.items()) + '/>'

# CHRISTMAS
def christmas_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    colors = [SPECTRUM[c] for c in ['red_bright','yellow_bright','green_bright','cyan_bright','blue_bright','magenta_bright']]
    for i in range(13):
        x, color = 50 + i * 70, colors[i % 6]
        s += [rect(x-4, 16, 8, 8, SPECTRUM['white']), rect(x-8, 24, 16, 24, color), rect(x-4, 28, 4, 4, SPECTRUM['white_bright'])]
    return svg('0 0 900 72', s)

def christmas_garland():
    s = [path('M0 24 Q75 32 150 24 Q225 16 300 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '3'})]
    for i in range(5):
        x = 30 + i * 60
        s += [rect(x-16, 32, 8, 8, SPECTRUM['green_bright']), rect(x-8, 28, 8, 8, SPECTRUM['green_bright']),
              rect(x, 32, 8, 8, SPECTRUM['green_bright']), rect(x+8, 28, 8, 8, SPECTRUM['green_bright']),
              rect(x-4, 40, 8, 8, SPECTRUM['red_bright']), rect(x+4, 44, 8, 8, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def christmas_footer():
    s = [rect(0, 56, 300, 16, SPECTRUM['white_bright']), rect(0, 48, 300, 8, SPECTRUM['cyan_bright'])]
    for x in [30, 90, 150, 210, 270]:
        for y in [16, 32]:
            s += [rect(x-4, y-4, 8, 8, SPECTRUM['white_bright']), rect(x-8, y, 2, 2, SPECTRUM['cyan_bright']),
                  rect(x+6, y, 2, 2, SPECTRUM['cyan_bright']), rect(x, y-8, 2, 2, SPECTRUM['cyan_bright']),
                  rect(x, y+6, 2, 2, SPECTRUM['cyan_bright'])]
    return svg('0 0 300 72', s)

def christmas_snow_cap(v):
    s = [rect(0, 16, 48, 8, SPECTRUM['white_bright'])]
    s.append(rect(8 if v==1 else 4, 8, 32 if v==1 else 40, 8, SPECTRUM['cyan_bright']) if v<3 else rect(8, 8, 32, 8, SPECTRUM['white_bright']))
    return svg('0 0 48 24', s)

# EASTER - Pastel eggs with pixel patterns
def easter_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    colors = [SPECTRUM[c] for c in ['cyan_bright','yellow_bright','magenta_bright','green_bright']]
    for i in range(13):
        x, color = 50 + i * 70, colors[i % 4]
        s += [rect(x-4, 16, 8, 8, SPECTRUM['white']), rect(x-8, 24, 16, 24, color),
              rect(x-6, 28, 2, 2, SPECTRUM['white_bright']), rect(x, 32, 2, 2, SPECTRUM['white_bright']),
              rect(x+4, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 900 72', s)

def easter_garland():
    s = [path('M0 24 Q75 28 150 24 Q225 20 300 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '3'})]
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    for i in range(5):
        x, color = 30 + i * 60, colors[i % 3]
        s += [rect(x-8, 28, 16, 20, color), rect(x-4, 32, 2, 2, SPECTRUM['white_bright']),
              rect(x+2, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 300 72', s)

def easter_footer():
    s = [rect(0, 56, 300, 16, SPECTRUM['green_bright'])]
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    for i, x in enumerate([30, 90, 150, 210, 270]):
        color = colors[i % 3]
        s += [rect(x-8, 32, 16, 20, color), rect(x-4, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 300 72', s)

def easter_egg_cap(v):
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    s = [rect(8, 8, 32, 16, colors[v % 3]), rect(12, 10, 2, 2, SPECTRUM['white_bright']), rect(20, 14, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 48 24', s)

# GUY FAWKES - Fireworks pixels
def guyfawkes_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    colors = RAINBOW
    for i in range(13):
        x, color = 50 + i * 70, colors[i % 6]
        # Firework burst pattern
        s += [rect(x-4, 20, 8, 8, color), rect(x-12, 24, 4, 4, color), rect(x+8, 24, 4, 4, color),
              rect(x-8, 32, 4, 4, color), rect(x+4, 32, 4, 4, color)]
    return svg('0 0 900 72', s)

def guyfawkes_garland():
    s = [path('M0 24 L300 24', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(6):
        x = 25 + i * 50
        color = RAINBOW[i % 6]
        # Star burst
        s += [rect(x-4, 28, 8, 8, color), rect(x-8, 32, 4, 4, color), rect(x+4, 32, 4, 4, color),
              rect(x, 36, 2, 2, SPECTRUM['yellow_bright'])]
    return svg('0 0 300 72', s)

def guyfawkes_footer():
    s = [rect(0, 64, 300, 8, SPECTRUM['black'])]
    for i in range(10):
        x, color = 15 + i * 30, RAINBOW[i % 6]
        s += [rect(x, 32, 4, 24, color), rect(x-4, 28, 4, 4, SPECTRUM['yellow_bright']), rect(x+4, 24, 4, 4, SPECTRUM['yellow_bright'])]
    return svg('0 0 300 72', s)

def guyfawkes_cap(v):
    color = RAINBOW[v % 6]
    s = [rect(16, 8, 16, 16, color), rect(8, 12, 4, 4, SPECTRUM['yellow_bright']), rect(32, 12, 4, 4, SPECTRUM['yellow_bright'])]
    return svg('0 0 48 24', s)

# HALLOWEEN - Orange and black
def halloween_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(13):
        x = 50 + i * 70
        color = SPECTRUM['yellow_bright'] if i % 2 else SPECTRUM['red']  # Orange approximation
        s += [rect(x-4, 16, 8, 8, SPECTRUM['black']), rect(x-8, 24, 16, 24, color),
              rect(x-4, 32, 2, 4, SPECTRUM['black']), rect(x+2, 32, 2, 4, SPECTRUM['black']),  # Eyes
              rect(x-2, 40, 4, 2, SPECTRUM['black'])]  # Mouth
    return svg('0 0 900 72', s)

def halloween_garland():
    s = [path('M0 24 Q75 32 150 24 Q225 16 300 24', stroke=SPECTRUM['black'], fill='none', **{'stroke-width': '3'})]
    for i in range(5):
        x = 30 + i * 60
        # Pumpkin
        s += [rect(x-12, 28, 24, 20, SPECTRUM['red' if i % 2 else 'yellow_bright']),
              rect(x-4, 20, 8, 8, SPECTRUM['green']),  # Stem
              rect(x-6, 34, 2, 4, SPECTRUM['black']), rect(x+4, 34, 2, 4, SPECTRUM['black']),  # Eyes
              rect(x-2, 40, 4, 2, SPECTRUM['black'])]  # Mouth
    return svg('0 0 300 72', s)

def halloween_footer():
    s = [rect(0, 56, 300, 16, SPECTRUM['black'])]
    for i in range(8):
        x = 20 + i * 35
        # Gravestones
        s += [rect(x, 32, 16, 20, SPECTRUM['white']), rect(x+4, 28, 8, 4, SPECTRUM['white'])]
    return svg('0 0 300 72', s)

def halloween_cap(v):
    color = SPECTRUM['red'] if v % 2 else SPECTRUM['yellow_bright']
    s = [rect(8, 8, 32, 16, color), rect(16, 4, 8, 4, SPECTRUM['green']), rect(24, 4, 8, 4, SPECTRUM['green'])]
    return svg('0 0 48 24', s)

# NEW YEAR - Rainbow and fireworks
def new_year_fireworks():
    s = []
    for i in range(12):
        x, y = 40 + i * 70, 24 + (i % 3) * 12
        color = RAINBOW[i % 6]
        # Starburst
        s += [rect(x-4, y-4, 8, 8, color), rect(x-12, y, 4, 4, color), rect(x+8, y, 4, 4, color),
              rect(x, y-12, 4, 4, color), rect(x, y+8, 4, 4, color)]
    return svg('0 0 900 72', s)

def new_year_garland():
    s = []
    # Rainbow stripe banner
    for i, color in enumerate(RAINBOW):
        s.append(rect(i * 50, 24, 50, 24, color))
    return svg('0 0 300 72', s)

def new_year_footer():
    s = []
    # "2027" in pixel blocks (simplified)
    for i in range(37):  # Rainbow pattern
        s.append(rect(i * 8, 48, 8, 24, RAINBOW[i % 6]))
    return svg('0 0 300 72', s)

def new_year_card_cap(v):
    s = []
    for i in range(6):
        s.append(rect(i * 8, 8, 8, 16, RAINBOW[i % 6]))
    return svg('0 0 48 24', s)

# REMEMBRANCE - Poppies (red with black center)
def remembrance_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(13):
        x = 50 + i * 70
        # Poppy flower
        s += [rect(x-8, 24, 16, 16, SPECTRUM['red_bright']),  # Petals
              rect(x-4, 28, 8, 8, SPECTRUM['black']),  # Center
              rect(x-2, 40, 4, 8, SPECTRUM['green'])]  # Stem
    return svg('0 0 900 72', s)

def remembrance_garland():
    s = [path('M0 24 Q75 28 150 24 Q225 20 300 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '2'})]
    for i in range(5):
        x = 30 + i * 60
        s += [rect(x-8, 28, 16, 16, SPECTRUM['red_bright']), rect(x-4, 32, 8, 8, SPECTRUM['black'])]
    return svg('0 0 300 72', s)

def remembrance_footer():
    s = [rect(0, 56, 300, 16, SPECTRUM['green'])]
    for i in range(8):
        x = 20 + i * 35
        s += [rect(x, 32, 12, 12, SPECTRUM['red_bright']), rect(x+2, 34, 8, 8, SPECTRUM['black'])]
    return svg('0 0 300 72', s)

def remembrance_silhouettes():
    s = []
    for i in range(5):
        x = 30 + i * 60
        # Soldier silhouette (simple)
        s += [rect(x-4, 32, 8, 24, SPECTRUM['black']), rect(x-6, 28, 12, 4, SPECTRUM['black'])]
    return svg('0 0 300 72', s)

def remembrance_cap(v):
    s = [rect(12, 8, 24, 12, SPECTRUM['red_bright']), rect(16, 10, 16, 8, SPECTRUM['black'])]
    return svg('0 0 48 24', s)

# ST ANDREW - Scottish flag (blue with white X)
def st_andrew_footer_tile():
    s = [rect(0, 0, 300, 72, SPECTRUM['blue']),
         path('M0 0 L300 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'}),
         path('M300 0 L0 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'})]
    return svg('0 0 300 72', s)

def st_andrew_news_strip():
    s = [rect(0, 0, 300, 72, SPECTRUM['blue']),
         path('M0 0 L300 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'}),
         path('M300 0 L0 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'})]
    return svg('0 0 300 72', s)

# ST DAVID - Welsh flag (green/white with red dragon simplified)
def st_david_header_footer_tile():
    s = [rect(0, 0, 300, 36, SPECTRUM['white_bright']), rect(0, 36, 300, 36, SPECTRUM['green_bright'])]
    for x in [100, 200]:
        s += [rect(x-8, 28, 16, 16, SPECTRUM['red_bright'])]  # Simplified dragon
    return svg('0 0 300 72', s)

def st_david_news_strip():
    s = [rect(0, 0, 300, 36, SPECTRUM['white_bright']), rect(0, 36, 300, 36, SPECTRUM['green_bright'])]
    return svg('0 0 300 72', s)

def st_david_article_cap(v):
    s = [rect(0, 0, 48, 12, SPECTRUM['white_bright']), rect(0, 12, 48, 12, SPECTRUM['green_bright']),
         rect(16, 8, 16, 8, SPECTRUM['red_bright'])]
    return svg('0 0 48 24', s)

# ST GEORGE - English flag (white with red cross)
def st_george_footer_tile():
    s = [rect(0, 0, 300, 72, SPECTRUM['white_bright']),
         rect(140, 0, 20, 72, SPECTRUM['red_bright']),
         rect(0, 26, 300, 20, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def st_george_news_strip():
    s = [rect(0, 0, 300, 72, SPECTRUM['white_bright']),
         rect(140, 0, 20, 72, SPECTRUM['red_bright']),
         rect(0, 26, 300, 20, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

# ST PATRICK - Irish flag (green/white/orange)
def st_patrick_footer_tile():
    s = [rect(0, 0, 100, 72, SPECTRUM['green_bright']),
         rect(100, 0, 100, 72, SPECTRUM['white_bright']),
         rect(200, 0, 100, 72, SPECTRUM['red'])]  # Orange approximation
    return svg('0 0 300 72', s)

def st_patrick_news_strip():
    s = [rect(0, 0, 100, 72, SPECTRUM['green_bright']),
         rect(100, 0, 100, 72, SPECTRUM['white_bright']),
         rect(200, 0, 100, 72, SPECTRUM['red'])]
    return svg('0 0 300 72', s)

# VALENTINES - Hearts
def valentines_lights():
    s = [path('M0 16 L900 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(13):
        x = 50 + i * 70
        # Pixel heart
        s += [rect(x-8, 24, 6, 6, SPECTRUM['red_bright']), rect(x+2, 24, 6, 6, SPECTRUM['red_bright']),
              rect(x-10, 30, 20, 8, SPECTRUM['red_bright']), rect(x-6, 38, 12, 6, SPECTRUM['red_bright']),
              rect(x-2, 44, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 900 72', s)

def valentines_garland():
    s = [path('M0 24 Q75 32 150 24 Q225 16 300 24', stroke=SPECTRUM['magenta'], fill='none', **{'stroke-width': '3'})]
    for i in range(6):
        x = 25 + i * 50
        s += [rect(x-6, 28, 4, 4, SPECTRUM['red_bright']), rect(x+2, 28, 4, 4, SPECTRUM['red_bright']),
              rect(x-8, 32, 12, 6, SPECTRUM['red_bright']), rect(x-4, 38, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def valentines_footer():
    s = [rect(0, 56, 300, 16, SPECTRUM['magenta'])]
    for i in range(8):
        x = 20 + i * 35
        s += [rect(x-6, 32, 4, 4, SPECTRUM['red_bright']), rect(x+2, 32, 4, 4, SPECTRUM['red_bright']),
              rect(x-8, 36, 12, 6, SPECTRUM['red_bright']), rect(x-4, 42, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def valentines_heart_cap(v):
    s = [rect(12, 8, 4, 4, SPECTRUM['red_bright']), rect(20, 8, 4, 4, SPECTRUM['red_bright']),
         rect(10, 12, 16, 6, SPECTRUM['red_bright']), rect(14, 18, 8, 4, SPECTRUM['red_bright'])]
    return svg('0 0 48 24', s)

# Generate all files
files = {
    'christmas-lights.svg': christmas_lights(),
    'christmas-garland.svg': christmas_garland(),
    'christmas-footer.svg': christmas_footer(),
    **{f'christmas-snow-cap-{i}.svg': christmas_snow_cap(i) for i in [1,2,3]},
    'easter-lights.svg': easter_lights(),
    'easter-garland.svg': easter_garland(),
    'easter-footer.svg': easter_footer(),
    **{f'easter-egg-cap-{i}.svg': easter_egg_cap(i) for i in [1,2,3]},
    'guyfawkes-lights.svg': guyfawkes_lights(),
    'guyfawkes-garland.svg': guyfawkes_garland(),
    'guyfawkes-footer.svg': guyfawkes_footer(),
    **{f'guyfawkes-cap-{i}.svg': guyfawkes_cap(i) for i in [1,2,3]},
    'halloween-lights.svg': halloween_lights(),
    'halloween-garland.svg': halloween_garland(),
    'halloween-footer.svg': halloween_footer(),
    **{f'halloween-cap-{i}.svg': halloween_cap(i) for i in [1,2,3]},
    'new-year-fireworks.svg': new_year_fireworks(),
    'new-year-garland.svg': new_year_garland(),
    'new-year-footer.svg': new_year_footer(),
    **{f'new-year-card-cap-{i}.svg': new_year_card_cap(i) for i in [1,2,3]},
    'remembrance-lights.svg': remembrance_lights(),
    'remembrance-garland.svg': remembrance_garland(),
    'remembrance-footer.svg': remembrance_footer(),
    'remembrance-silhouettes.svg': remembrance_silhouettes(),
    **{f'remembrance-cap-{i}.svg': remembrance_cap(i) for i in [1,2,3]},
    'st-andrew-footer-tile.svg': st_andrew_footer_tile(),
    'st-andrew-news-strip.svg': st_andrew_news_strip(),
    'st-david-header-footer-tile.svg': st_david_header_footer_tile(),
    'st-david-news-strip.svg': st_david_news_strip(),
    **{f'st-david-article-cap-0{i}.svg': st_david_article_cap(i) for i in [1,2,3]},
    'st-george-footer-tile.svg': st_george_footer_tile(),
    'st-george-news-strip.svg': st_george_news_strip(),
    'st-patrick-footer-tile.svg': st_patrick_footer_tile(),
    'st-patrick-news-strip.svg': st_patrick_news_strip(),
    'valentines-lights.svg': valentines_lights(),
    'valentines-garland.svg': valentines_garland(),
    'valentines-footer.svg': valentines_footer(),
    **{f'valentines-heart-cap-{i}.svg': valentines_heart_cap(i) for i in [1,2,3]},
}

if __name__ == '__main__':
    import os
    for filename, content in files.items():
        with open(f'../assets/seasons/{filename}', 'w') as f:
            f.write(content)
        print(f'✓ {filename}')
    print(f'\n{len(files)} Spectrum-styled seasonal SVGs generated!')
