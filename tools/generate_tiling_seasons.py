#!/usr/bin/env python3
"""Generate seamlessly tiling ZX Spectrum seasonal decorations with strict palette."""

# Strict ZX Spectrum 15-color palette - ONLY these colors allowed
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

# Classic Spectrum rainbow: red, yellow, green, cyan (NO blue, magenta, or orange)
RAINBOW = [SPECTRUM['red_bright'], SPECTRUM['yellow_bright'], SPECTRUM['green_bright'], SPECTRUM['cyan_bright']]

# Spectrum order for multi-color sequences: blue, red, magenta, green, cyan, yellow, white
SPECTRUM_ORDER = [SPECTRUM['blue_bright'], SPECTRUM['red_bright'], SPECTRUM['magenta_bright'], 
                  SPECTRUM['green_bright'], SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['white_bright']]

def svg(viewBox, shapes):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewBox}" fill="none" aria-hidden="true" shape-rendering="crispEdges">\n' + '\n'.join(shapes) + '\n</svg>'

def rect(x, y, w, h, fill): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>'
def path(d, **a): return f'<path d="{d}" ' + ' '.join(f'{k}="{v}"' for k,v in a.items()) + '/>'

# CHRISTMAS - Seamless 150px tile width for garland/footer
def christmas_lights():
    # 490px seamless tile (7 bulbs × 70px spacing = full Spectrum order cycle)
    s = [path('M0 16 L490 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    colors = SPECTRUM_ORDER  # blue, red, magenta, green, cyan, yellow, white
    for i in range(7):
        x, color = 50 + i * 70, colors[i]
        s += [rect(x-4, 16, 8, 8, SPECTRUM['white']), rect(x-8, 24, 16, 24, color), rect(x-4, 28, 4, 4, SPECTRUM['white_bright'])]
    return svg('0 0 490 72', s)

def christmas_garland():
    # Seamless 150px tile (2 holly clusters per tile)
    s = [path('M0 24 Q37.5 28 75 24 Q112.5 20 150 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '3'})]
    # Holly clusters at 30px and 120px (seamlessly tiles at 150px intervals)
    for x in [30, 120]:
        s += [rect(x-16, 32, 8, 8, SPECTRUM['green_bright']), rect(x-8, 28, 8, 8, SPECTRUM['green_bright']),
              rect(x, 32, 8, 8, SPECTRUM['green_bright']), rect(x+8, 28, 8, 8, SPECTRUM['green_bright']),
              rect(x-4, 40, 8, 8, SPECTRUM['red_bright']), rect(x+4, 44, 8, 8, SPECTRUM['red_bright'])]
    return svg('0 0 150 72', s)

def christmas_footer():
    # Seamless 150px tile - snow pattern without solid bars
    s = []
    # Snowflakes pattern (tiles seamlessly)
    for x in [15, 60, 105, 150]:  # 150px wraps to 0
        for y in [16, 32]:
            s += [rect((x-4) % 150, y-4, 8, 8, SPECTRUM['white_bright']), 
                  rect((x-8) % 150, y, 2, 2, SPECTRUM['cyan_bright']),
                  rect((x+6) % 150, y, 2, 2, SPECTRUM['cyan_bright']), 
                  rect(x % 150, y-8, 2, 2, SPECTRUM['cyan_bright']),
                  rect(x % 150, y+6, 2, 2, SPECTRUM['cyan_bright'])]
    # Ground layer - pixel pattern that tiles
    for x in range(0, 150, 16):
        s += [rect(x, 56, 8, 8, SPECTRUM['white_bright']), rect(x+8, 56, 8, 8, SPECTRUM['cyan_bright']),
              rect(x, 64, 8, 8, SPECTRUM['cyan_bright']), rect(x+8, 64, 8, 8, SPECTRUM['white_bright'])]
    return svg('0 0 150 72', s)

def christmas_snow_cap(v):
    s = [rect(0, 16, 48, 8, SPECTRUM['white_bright'])]
    s.append(rect(8 if v==1 else 4, 8, 32 if v==1 else 40, 8, SPECTRUM['cyan_bright']) if v<3 else rect(8, 8, 32, 8, SPECTRUM['white_bright']))
    return svg('0 0 48 24', s)

# EASTER - 150px seamless tiles
def easter_lights():
    # 280px seamless tile (4 bulbs × 70px spacing)
    s = [path('M0 16 L280 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    colors = [SPECTRUM[c] for c in ['cyan_bright','yellow_bright','magenta_bright','green_bright']]
    for i in range(4):
        x, color = 50 + i * 70, colors[i]
        s += [rect(x-4, 16, 8, 8, SPECTRUM['white']), rect(x-8, 24, 16, 24, color),
              rect(x-6, 28, 2, 2, SPECTRUM['white_bright']), rect(x, 32, 2, 2, SPECTRUM['white_bright']),
              rect(x+4, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 280 72', s)

def easter_garland():
    s = [path('M0 24 Q37.5 26 75 24 Q112.5 22 150 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '3'})]
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    for i, x in enumerate([30, 90, 150]):  # 150 wraps to 0
        color = colors[i % 3]
        s += [rect(x % 150-8, 28, 16, 20, color), rect(x % 150-4, 32, 2, 2, SPECTRUM['white_bright']),
              rect(x % 150+2, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 150 72', s)

def easter_footer():
    s = [rect(0, 56, 150, 16, SPECTRUM['green_bright'])]
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    for i in range(5):
        x = 15 + i * 30
        color = colors[i % 3]
        s += [rect(x % 150-8, 32, 16, 20, color), rect(x % 150-4, 36, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 150 72', s)

def easter_egg_cap(v):
    colors = [SPECTRUM['cyan_bright'], SPECTRUM['yellow_bright'], SPECTRUM['magenta_bright']]
    s = [rect(8, 8, 32, 16, colors[v % 3]), rect(12, 10, 2, 2, SPECTRUM['white_bright']), rect(20, 14, 2, 2, SPECTRUM['white_bright'])]
    return svg('0 0 48 24', s)

# HALLOWEEN - 150px tiles
def halloween_lights():
    # 140px seamless tile (2 pumpkins × 70px) - orange replaced with white
    s = [path('M0 16 L140 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(2):
        x = 50 + i * 70
        color = SPECTRUM['white_bright']  # Orange → White per requirements
        s += [rect(x-4, 16, 8, 8, SPECTRUM['black']), rect(x-8, 24, 16, 24, color),
              rect(x-4, 32, 2, 4, SPECTRUM['black']), rect(x+2, 32, 2, 4, SPECTRUM['black']),
              rect(x-2, 40, 4, 2, SPECTRUM['black'])]
    return svg('0 0 140 72', s)

def halloween_garland():
    s = [path('M0 24 Q37.5 28 75 24 Q112.5 20 150 24', stroke=SPECTRUM['black'], fill='none', **{'stroke-width': '3'})]
    for i, x in enumerate([30, 90, 150]):
        color = SPECTRUM['white_bright']  # Orange → White
        s += [rect(x % 150-12, 28, 24, 20, color), rect(x % 150-4, 20, 8, 8, SPECTRUM['green']),
              rect(x % 150-6, 34, 2, 4, SPECTRUM['black']), rect(x % 150+4, 34, 2, 4, SPECTRUM['black']),
              rect(x % 150-2, 40, 4, 2, SPECTRUM['black'])]
    return svg('0 0 150 72', s)

def halloween_footer():
    s = [rect(0, 56, 150, 16, SPECTRUM['black'])]
    for i in range(5):
        x = 15 + i * 30
        s += [rect(x % 150-8, 32, 16, 20, SPECTRUM['white']), rect(x % 150-4, 28, 8, 4, SPECTRUM['white'])]
    return svg('0 0 150 72', s)

def halloween_cap(v):
    color = SPECTRUM['white_bright']  # Orange → White
    s = [rect(8, 8, 32, 16, color), rect(16, 4, 8, 4, SPECTRUM['green']), rect(24, 4, 8, 4, SPECTRUM['green'])]
    return svg('0 0 48 24', s)

# NEW YEAR - 150px tiles
def new_year_fireworks():
    # 420px seamless tile (6 bursts × 70px)
    s = []
    for i in range(6):
        x, y = 40 + i * 70, 24 + (i % 3) * 12
        color = RAINBOW[i % 4]
        s += [rect(x-4, y-4, 8, 8, color), rect(x-12, y, 4, 4, color), rect(x+8, y, 4, 4, color),
              rect(x, y-12, 4, 4, color), rect(x, y+8, 4, 4, color)]
    return svg('0 0 420 72', s)

def new_year_garland():
    # Rainbow stripe - 160px tile (40px per color, 4-color Spectrum rainbow)
    s = []
    for i in range(4):
        s.append(rect(i * 40, 24, 40, 24, RAINBOW[i]))
    return svg('0 0 160 72', s)

def new_year_footer():
    # Rainbow pattern - 4-color Spectrum rainbow
    s = []
    for i in range(20):
        s.append(rect(i * 8, 48, 8, 24, RAINBOW[i % 4]))
    return svg('0 0 160 72', s)

def new_year_card_cap(v):
    s = []
    for i in range(6):
        s.append(rect(i * 8, 8, 8, 16, RAINBOW[i % 4]))
    return svg('0 0 48 24', s)

# GUY FAWKES - 150px tiles
def guyfawkes_lights():
    # 420px seamless tile (6 bursts × 70px)
    s = [path('M0 16 L420 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(6):
        x, color = 50 + i * 70, RAINBOW[i % 4]
        s += [rect(x-4, 20, 8, 8, color), rect(x-12, 24, 4, 4, color), rect(x+8, 24, 4, 4, color),
              rect(x-8, 32, 4, 4, color), rect(x+4, 32, 4, 4, color)]
    return svg('0 0 420 72', s)

def guyfawkes_garland():
    s = [path('M0 24 L150 24', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(3):
        x = 25 + i * 50
        color = RAINBOW[i % 4]
        s += [rect(x-4, 28, 8, 8, color), rect(x-8, 32, 4, 4, color), rect(x+4, 32, 4, 4, color),
              rect(x, 36, 2, 2, SPECTRUM['yellow_bright'])]
    return svg('0 0 150 72', s)

def guyfawkes_footer():
    s = [rect(0, 64, 150, 8, SPECTRUM['black'])]
    for i in range(5):
        x, color = 15 + i * 30, RAINBOW[i % 4]
        s += [rect(x % 150, 32, 4, 24, color), rect(x % 150-4, 28, 4, 4, SPECTRUM['yellow_bright']), 
              rect(x % 150+4, 24, 4, 4, SPECTRUM['yellow_bright'])]
    return svg('0 0 150 72', s)

def guyfawkes_cap(v):
    color = RAINBOW[v % 6]
    s = [rect(16, 8, 16, 16, color), rect(8, 12, 4, 4, SPECTRUM['yellow_bright']), rect(32, 12, 4, 4, SPECTRUM['yellow_bright'])]
    return svg('0 0 48 24', s)

# REMEMBRANCE - 150px tiles
def remembrance_lights():
    # 420px seamless tile (6 poppies × 70px)
    s = [path('M0 16 L420 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(6):
        x = 50 + i * 70
        s += [rect(x-8, 24, 16, 16, SPECTRUM['red_bright']), rect(x-4, 28, 8, 8, SPECTRUM['black']),
              rect(x-2, 40, 4, 8, SPECTRUM['green'])]
    return svg('0 0 420 72', s)

def remembrance_garland():
    s = [path('M0 24 Q37.5 26 75 24 Q112.5 22 150 24', stroke=SPECTRUM['green'], fill='none', **{'stroke-width': '2'})]
    for i, x in enumerate([30, 90, 150]):
        s += [rect(x % 150-8, 28, 16, 16, SPECTRUM['red_bright']), rect(x % 150-4, 32, 8, 8, SPECTRUM['black'])]
    return svg('0 0 150 72', s)

def remembrance_footer():
    s = [rect(0, 56, 150, 16, SPECTRUM['green'])]
    for i in range(5):
        x = 15 + i * 30
        s += [rect(x % 150-6, 32, 12, 12, SPECTRUM['red_bright']), rect(x % 150-4, 34, 8, 8, SPECTRUM['black'])]
    return svg('0 0 150 72', s)

def remembrance_silhouettes():
    s = []
    for i in range(3):
        x = 25 + i * 50
        s += [rect(x-4, 32, 8, 24, SPECTRUM['black']), rect(x-6, 28, 12, 4, SPECTRUM['black'])]
    return svg('0 0 150 72', s)

def remembrance_cap(v):
    s = [rect(12, 8, 24, 12, SPECTRUM['red_bright']), rect(16, 10, 16, 8, SPECTRUM['black'])]
    return svg('0 0 48 24', s)

# VALENTINES - 150px tiles
def valentines_lights():
    # 420px seamless tile (6 hearts × 70px)
    s = [path('M0 16 L420 16', stroke=SPECTRUM['black'], **{'stroke-width': '2'})]
    for i in range(6):
        x = 50 + i * 70
        s += [rect(x-8, 24, 6, 6, SPECTRUM['red_bright']), rect(x+2, 24, 6, 6, SPECTRUM['red_bright']),
              rect(x-10, 30, 20, 8, SPECTRUM['red_bright']), rect(x-6, 38, 12, 6, SPECTRUM['red_bright']),
              rect(x-2, 44, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 420 72', s)

def valentines_garland():
    s = [path('M0 24 Q37.5 28 75 24 Q112.5 20 150 24', stroke=SPECTRUM['magenta'], fill='none', **{'stroke-width': '3'})]
    for i in range(3):
        x = 25 + i * 50
        s += [rect(x-6, 28, 4, 4, SPECTRUM['red_bright']), rect(x+2, 28, 4, 4, SPECTRUM['red_bright']),
              rect(x-8, 32, 12, 6, SPECTRUM['red_bright']), rect(x-4, 38, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 150 72', s)

def valentines_footer():
    s = [rect(0, 56, 150, 16, SPECTRUM['magenta'])]
    for i in range(5):
        x = 15 + i * 30
        s += [rect(x % 150-6, 32, 4, 4, SPECTRUM['red_bright']), rect(x % 150+2, 32, 4, 4, SPECTRUM['red_bright']),
              rect(x % 150-8, 36, 12, 6, SPECTRUM['red_bright']), rect(x % 150-4, 42, 4, 4, SPECTRUM['red_bright'])]
    return svg('0 0 150 72', s)

def valentines_heart_cap(v):
    s = [rect(12, 8, 4, 4, SPECTRUM['red_bright']), rect(20, 8, 4, 4, SPECTRUM['red_bright']),
         rect(10, 12, 16, 6, SPECTRUM['red_bright']), rect(14, 18, 8, 4, SPECTRUM['red_bright'])]
    return svg('0 0 48 24', s)

# ST DAYS - Keep 300px for flags
def st_andrew_footer_tile():
    s = [rect(0, 0, 300, 72, SPECTRUM['blue']),
         path('M0 0 L300 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'}),
         path('M300 0 L0 72', stroke=SPECTRUM['white_bright'], **{'stroke-width': '8'})]
    return svg('0 0 300 72', s)

def st_andrew_news_strip():
    return st_andrew_footer_tile()

def st_david_header_footer_tile():
    s = [rect(0, 0, 300, 36, SPECTRUM['white_bright']), rect(0, 36, 300, 36, SPECTRUM['green_bright'])]
    for x in [100, 200]:
        s += [rect(x-8, 28, 16, 16, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def st_david_news_strip():
    s = [rect(0, 0, 300, 36, SPECTRUM['white_bright']), rect(0, 36, 300, 36, SPECTRUM['green_bright'])]
    return svg('0 0 300 72', s)

def st_david_article_cap(v):
    s = [rect(0, 0, 48, 12, SPECTRUM['white_bright']), rect(0, 12, 48, 12, SPECTRUM['green_bright']),
         rect(16, 8, 16, 8, SPECTRUM['red_bright'])]
    return svg('0 0 48 24', s)

def st_george_footer_tile():
    s = [rect(0, 0, 300, 72, SPECTRUM['white_bright']),
         rect(140, 0, 20, 72, SPECTRUM['red_bright']),
         rect(0, 26, 300, 20, SPECTRUM['red_bright'])]
    return svg('0 0 300 72', s)

def st_george_news_strip():
    return st_george_footer_tile()

def st_patrick_footer_tile():
    s = [rect(0, 0, 100, 72, SPECTRUM['green_bright']),
         rect(100, 0, 100, 72, SPECTRUM['white_bright']),
         rect(200, 0, 100, 72, SPECTRUM['red'])]
    return svg('0 0 300 72', s)

def st_patrick_news_strip():
    return st_patrick_footer_tile()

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
    print(f'\n{len(files)} seamlessly tiling Spectrum seasonal SVGs generated!')
