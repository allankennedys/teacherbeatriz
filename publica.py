#!/usr/bin/env python3
"""Envia o site para https://beatrizgomesidiomas.agenciaalpi.com.br pela API da Hostinger (envio TUS).

Uso: python3 -I publica.py            envia todos os arquivos do site
     python3 -I publica.py index.html  envia só os arquivos citados

Token: ~/criador-sites-alpi/.segredo/hostinger.token (o mesmo do criador de sites; fora deste repositório).
A API não apaga arquivos: para remover algo do servidor, mande um PHP que se apaga (ver limpa_default).
"""
import json
import pathlib
import secrets
import sys
import urllib.parse
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent
CONTA = 'u200444179'
DOMINIO = 'beatrizgomesidiomas.agenciaalpi.com.br'
API = 'https://developers.hostinger.com'
TOKEN = pathlib.Path.home() / 'criador-sites-alpi' / '.segredo' / 'hostinger.token'
ENVIAR = ['index.html', 'robots.txt', 'sitemap.xml', '.htaccess', 'assets']


def pede(metodo, url, corpo=None, cab=None):
    cab = dict(cab or {}, **{'User-Agent': 'criador-sites-alpi/1.0'})
    req = urllib.request.Request(url, data=corpo, method=metodo, headers=cab)
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.status, r.read()


def enderecos_envio():
    corpo = json.dumps({'username': CONTA, 'domain': DOMINIO}).encode()
    _, raw = pede('POST', API + '/api/hosting/v1/files/upload-urls', corpo,
                  {'Authorization': 'Bearer ' + TOKEN.read_text().strip(), 'Content-Type': 'application/json',
                   'Accept': 'application/json'})
    return json.loads(raw)


def envia(alvo, rel, dados):
    url = alvo['url'] + '/' + urllib.parse.quote(rel) + '?override=true'
    base = {'X-Auth': alvo['auth_key'], 'X-Auth-Rest': alvo['rest_auth_key'], 'Tus-Resumable': '1.0.0'}
    s, _ = pede('POST', url, b'', dict(base, **{'Upload-Length': str(len(dados)), 'Upload-Offset': '0'}))
    if s != 201:
        raise RuntimeError(f'{rel}: criação devolveu {s}')
    if dados:
        s, _ = pede('PATCH', url, dados, dict(base, **{'Upload-Offset': '0', 'Content-Type': 'application/offset+octet-stream'}))
        if s not in (200, 204):
            raise RuntimeError(f'{rel}: envio devolveu {s}')


def lista():
    for item in ENVIAR:
        p = RAIZ / item
        if p.is_file():
            yield p
        elif p.is_dir():
            yield from sorted(f for f in p.rglob('*') if f.is_file())


def limpa_default(alvo):
    """Apaga o default.php que a Hostinger põe na pasta nova (o PHP se apaga depois)."""
    nome = f'limpa-{secrets.token_hex(8)}.php'
    php = ("<?php $f = __DIR__ . '/default.php'; $r = is_file($f) ? (unlink($f) ? 'apagado' : 'falhou') : 'nao havia';"
           " @unlink(__FILE__); header('Content-Type: text/plain'); echo $r;")
    envia(alvo, nome, php.encode())
    with urllib.request.urlopen(urllib.request.Request(f'https://{DOMINIO}/{nome}', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
        return r.read().decode()


def main():
    so = set(sys.argv[1:]) - {'--limpa-default'}
    alvo = enderecos_envio()
    n = 0
    for f in lista():
        rel = f.relative_to(RAIZ).as_posix()
        if so and rel not in so:
            continue
        envia(alvo, rel, f.read_bytes())
        n += 1
        print('enviado', rel, f.stat().st_size)
    if '--limpa-default' in sys.argv:
        print('default.php:', limpa_default(alvo))
    print(f'pronto: {n} arquivos em https://{DOMINIO}/')


if __name__ == '__main__':
    main()
