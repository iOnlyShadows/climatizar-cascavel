# Gera public/og.png (1200x630): só a logo, centralizada no fundo claro da página. Prévia do link no WhatsApp.
from PIL import Image
logo = Image.open("public/img/logo-climatizar-escura.png").convert("RGBA")
# a logo tem um véu quase transparente em volta que, ampliado, vira um retângulo: zera esse resto
logo.putalpha(logo.getchannel("A").point(lambda v: 0 if v < 40 else v))
fundo = Image.new("RGBA", (1200, 630), (244, 247, 250, 255))
larg = 760
logo = logo.resize((larg, round(logo.height * larg / logo.width)), Image.LANCZOS)
fundo.alpha_composite(logo, ((1200 - logo.width) // 2, (630 - logo.height) // 2))
fundo.convert("RGB").save("public/og.png", optimize=True)
