#!/usr/bin/env python3
"""Generate ZX Spectrum-themed seasonal SVG decorations."""

# ZX Spectrum 15-color palette
SPECTRUM = {
    'black': '#000000',
    'blue': '#0000D7',
    'blue_bright': '#0000FF',
    'red': '#D70000',
    'red_bright': '#FF0000',
    'magenta': '#D700D7',
    'magenta_bright': '#FF00FF',
    'green': '#00D700',
    'green_bright': '#00FF00',
    'cyan': '#00D7D7',
    'cyan_bright': '#00FFFF',
    'yellow': '#D7D700',
    'yellow_bright': '#FFFF00',
    'white': '#D7D7D7',
    'white_bright': '#FFFFFF',
}

# Rainbow stripe (loading border colors)
RAINBOW = [
    SPECTRUM['red_bright'],
    SPECTRUM['red_bright'],
    SPECTRUM['magenta_bright'],
    SPECTRUM['magenta_bright'],
    SPECTRUM['blue_bright'],
    SPECTRUM['blue_bright'],
    SPECTRUM['cyan_bright'],
    SPECTRUM['cyan_bright'],
    SPECTRUM['green_bright'],
    SPECTRUM['green_bright'],
    SPECTRUM['yellow_bright'],
    SPECTRUM['yellow_bright'],
]

def svg_header(viewBox, **attrs):
    """Generate SVG opening tag."""
    attr_str = ' '.join(f'{k}="{v}"' for k, v in attrs.items())
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewBox}" {attr_str} shape-rendering="crispEdges">'

def rect(x, y, w, h, fill, **attrs):
    """Generate a rectangle element."""
    attr_str = ' '.join(f'{k}="{v}"' for k, v in attrs.items())
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" {attr_str}/>'

def circle(cx, cy, r, fill, **attrs):
    """Generate a circle element (for pixel bulbs)."""
    attr_str = ' '.join(f'{k}="{v}"' for k, v in attrs.items())
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" {attr_str}/>'

def path(d, fill='none', stroke='none', **attrs):
    """Generate a path element."""
    attr_str = ' '.join(f'{k}="{v}"' for k, v in attrs.items())
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" {attr_str}/>'

# Christmas Lights (900x72) - Pixel bulbs with wire
def christmas_lights():
    svg = [svg_header('0 0 900 72', **{'fill': 'none', 'aria-hidden': 'true'})]
    
    # Wire
    svg.append(f'<path d="M0 16 L900 16" stroke="{SPECTRUM["black"]}" stroke-width="2"/>')
    
    # Bright colored pixel bulbs every 70px
    colors = [
        SPECTRUM['red_bright'],
        SPECTRUM['yellow_bright'],
        SPECTRUM['green_bright'],
        SPECTRUM['cyan_bright'],
        SPECTRUM['blue_bright'],
        SPECTRUM['magenta_bright'],
    ]
    
    for i in range(13):
        x = 50 + i * 70
        y = 16
        color = colors[i % len(colors)]
        
        # Socket (8px square)
        svg.append(rect(x - 4, y, 8, 8, SPECTRUM['white']))
        
        # Bulb (16x16 pixel bulb)
        svg.append(rect(x - 8, y + 8, 16, 24, color))
        # Highlight
        svg.append(rect(x - 4, y + 12, 4, 4, SPECTRUM['white_bright']))
    
    svg.append('</svg>')
    return '\n'.join(svg)

# Christmas Garland (300x72) - Pixel holly pattern
def christmas_garland():
    svg = [svg_header('0 0 300 72', **{'fill': 'none', 'aria-hidden': 'true'})]
    
    # String
    svg.append(f'<path d="M0 24 Q75 32 150 24 Q225 16 300 24" stroke="{SPECTRUM["green"]}" stroke-width="3" fill="none"/>')
    
    # Holly leaves and berries (8x8 pattern) every 60px
    for i in range(5):
        x = 30 + i * 60
        y = 24
        
        # Holly leaves (green 8x8 blocks)
        svg.append(rect(x - 16, y + 8, 8, 8, SPECTRUM['green_bright']))
        svg.append(rect(x - 8, y + 4, 8, 8, SPECTRUM['green_bright']))
        svg.append(rect(x, y + 8, 8, 8, SPECTRUM['green_bright']))
        svg.append(rect(x + 8, y + 4, 8, 8, SPECTRUM['green_bright']))
        
        # Berries (red 8x8 blocks)
        svg.append(rect(x - 4, y + 16, 8, 8, SPECTRUM['red_bright']))
        svg.append(rect(x + 4, y + 20, 8, 8, SPECTRUM['red_bright']))
    
    svg.append('</svg>')
    return '\n'.join(svg)

# Christmas Footer (300x72) - Snow pattern
def christmas_footer():
    svg = [svg_header('0 0 300 72', **{'fill': 'none', 'aria-hidden': 'true'})]
    
    # Snow drifts (white/cyan blocks)
    svg.append(rect(0, 56, 300, 16, SPECTRUM['white_bright']))
    svg.append(rect(0, 48, 300, 8, SPECTRUM['cyan_bright']))
    
    # Snowflakes (8x8 pixel pattern)
    for x in [30, 90, 150, 210, 270]:
        for y in [16, 32]:
            # Snowflake cross pattern
            svg.append(rect(x - 4, y - 4, 8, 8, SPECTRUM['white_bright']))
            svg.append(rect(x - 8, y, 2, 2, SPECTRUM['cyan_bright']))
            svg.append(rect(x + 6, y, 2, 2, SPECTRUM['cyan_bright']))
            svg.append(rect(x, y - 8, 2, 2, SPECTRUM['cyan_bright']))
            svg.append(rect(x, y + 6, 2, 2, SPECTRUM['cyan_bright']))
    
    svg.append('</svg>')
    return '\n'.join(svg)

# Christmas Snow Caps - simple white blocks
def christmas_snow_cap(variant):
    svg = [svg_header('0 0 48 24', **{'fill': 'none', 'aria-hidden': 'true'})]
    
    if variant == 1:
        svg.append(rect(0, 16, 48, 8, SPECTRUM['white_bright']))
        svg.append(rect(8, 8, 32, 8, SPECTRUM['cyan_bright']))
    elif variant == 2:
        svg.append(rect(0, 16, 48, 8, SPECTRUM['white_bright']))
        svg.append(rect(4, 8, 40, 8, SPECTRUM['cyan_bright']))
    else:
        svg.append(rect(0, 16, 48, 8, SPECTRUM['cyan_bright']))
        svg.append(rect(8, 8, 32, 8, SPECTRUM['white_bright']))
    
    svg.append('</svg>')
    return '\n'.join(svg)

# Generate all files
if __name__ == '__main__':
    import os
    seasons_dir = '../assets/seasons'
    
    files = {
        'christmas-lights.svg': christmas_lights(),
        'christmas-garland.svg': christmas_garland(),
        'christmas-footer.svg': christmas_footer(),
        'christmas-snow-cap-1.svg': christmas_snow_cap(1),
        'christmas-snow-cap-2.svg': christmas_snow_cap(2),
        'christmas-snow-cap-3.svg': christmas_snow_cap(3),
    }
    
    for filename, content in files.items():
        filepath = os.path.join(seasons_dir, filename)
        with open(filepath, 'w') as f:
            f.write(content)
        print(f'Generated {filename}')
