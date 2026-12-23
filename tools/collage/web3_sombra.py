# hornea la sombra del papel dentro de cada webp (evita filter: drop-shadow en vivo)
import cv2, numpy as np, os
D = '../../sitio/assets/collage/'
for n in ['dios', 'brazo', 'tierra', 'babel', 'ola', 'nietzsche', 'armino', 'astronomo', 'laotse', 'bar', 'venus']:
    im = cv2.imread(D + n + '.webp', -1).astype('float32'); w = im.shape[1]; u = w / 600; p = int(16 * u)
    abajo = n in ('bar', 'venus', 'armino', 'astronomo', 'nietzsche', 'babel')
    im = cv2.copyMakeBorder(im, p // 2, 0 if abajo else int(p * 1.5), p // 2, p, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); a = im[..., 3] / 255
    if n != 'babel':
        M = np.float32([[1, 0, 6 * u], [0, 1, 9 * u]])
        s = cv2.GaussianBlur(cv2.warpAffine(a, M, (a.shape[1], a.shape[0]), borderMode=cv2.BORDER_REPLICATE if abajo else cv2.BORDER_CONSTANT), (0, 0), 6 * u) * .46
        A = a + s * (1 - a); c = im[..., :3] * (a / np.maximum(A, 1e-4))[..., None]; im = np.dstack([c, A * 255])
    cv2.imwrite(D + n + '.webp', im.clip(0, 255).astype('uint8'), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(n, im.shape[:2], os.path.getsize(D + n + '.webp') // 1024)
