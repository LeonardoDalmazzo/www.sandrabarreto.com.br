"""Testa o formulário com o transporte real de e-mail desativado no PHP."""
from argparse import ArgumentParser
from email import policy
from email.parser import BytesParser
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
REQUEST = r"""
if (function_exists('mail') || realpath(sys_get_temp_dir()) !== realpath(getenv('TEST_DIR'))) exit(2);
$test = json_decode(stream_get_contents(STDIN), true, 8, JSON_THROW_ON_ERROR);
$_POST = $test['form'];
$_SERVER = $test['server'] + [
    'REQUEST_METHOD' => 'POST',
    'DOCUMENT_ROOT' => getcwd(),
    'HTTP_HOST' => 'localhost:8080',
    'HTTP_ORIGIN' => 'http://localhost:8080',
    'HTTP_ACCEPT' => 'application/json',
    'REMOTE_ADDR' => '127.0.0.1',
    'CONTENT_TYPE' => 'application/x-www-form-urlencoded;charset=UTF-8',
];
if ($test['transport'] !== 'disabled') {
    function mail($to, $subject, $body, $headers): bool {
        global $test;
        file_put_contents(getenv('TEST_DIR') . '/mail.json', json_encode(compact('to', 'subject', 'body', 'headers')));
        return $test['transport'] === 'accept';
    }
}
register_shutdown_function(static function () { echo PHP_EOL, http_response_code(); });
require 'api/contact/index.php';
"""


def validate(php, temp):
    recipient = 'atendimento@example.invalid'
    fields = dict(nome='João', email='joao@example.invalid', telefone='',
                  mensagem='Olá, gostaria de saber <horários>.\nMuito obrigado!', website='')
    capture = temp / 'mail.json'

    def submit(expected, server=None, transport='disabled', to=recipient, **changes):
        request = dict(form={**fields, **changes}, transport=transport, server=server or {})
        result = subprocess.run(
            [php, '-n', '-d', 'disable_functions=mail', '-d', f'sys_temp_dir={temp}', '-r', REQUEST],
            input=json.dumps(request).encode(), cwd=ROOT, capture_output=True, check=True, timeout=10,
            env=dict(os.environ, TEST_DIR=str(temp), SANDRA_CONTACT_TO=to, SANDRA_CONTACT_FROM='site@example.invalid'),
        )
        body, status = result.stdout.decode('utf-8').rsplit('\n', 1)
        assert int(status) == expected, (status, expected, body)
        if server and server.get('HTTP_ACCEPT') == 'text/html':
            return body
        reply = json.loads(body)
        assert reply['ok'] == (expected == 200) and reply['message'] and isinstance(reply['errors'], dict)
        return reply['errors']

    submit(405, server={'REQUEST_METHOD': 'GET'})
    submit(403, server={'HTTP_ORIGIN': 'https://example.invalid'})
    submit(413, server={'CONTENT_LENGTH': '32769'})
    submit(415, server={'CONTENT_TYPE': 'application/json'})
    submit(422, website='spam')
    submit(422, telefone=['array'])
    invalid = submit(422, nome='1', mensagem='Oi', telefone='12', email='test@example.invalid\r\nBcc: x@example.invalid')
    assert set(invalid) == {'nome', 'mensagem', 'telefone', 'email'}
    page = submit(422, server={'HTTP_ACCEPT': 'text/html'}, mensagem='Oi')
    assert '#contato' in page and 'wa.me/' in page and fields['email'] not in page
    submit(503, to='')
    submit(503)
    assert not capture.exists()
    submit(503, transport='reject')
    submit(200, transport='accept', destinatario='outro@example.invalid')
    mail = json.loads(capture.read_text(encoding='utf-8'))
    assert mail['to'] == recipient and mail['headers']['Reply-To'] == fields['email']
    assert 'site@example.invalid' in mail['headers']['From']
    assert not {'Cc', 'Bcc'}.intersection(mail['headers'])
    headers = ''.join(f'{name}: {value}\r\n' for name, value in mail['headers'].items())
    email = BytesParser(policy=policy.default).parsebytes((headers + '\r\n' + mail['body']).encode())
    text, html = [part.get_content() for part in email.iter_parts()]
    assert fields['mensagem'] in text and fields['nome'] in text
    assert '&lt;horários&gt;' in html and '<horários>' not in html
    capture.unlink()
    submit(409, transport='accept', mensagem=fields['mensagem'].replace('\n', '\r\n'))
    assert not capture.exists()
    submit(200, transport='accept', telefone='+55 (11) 98888-0000')
    submit(503, mensagem='Outra tentativa')
    submit(429, mensagem='Tentativas excedidas')
    state, = temp.glob('*/attempts.json')
    assert all(value not in state.read_text() for value in ['127.0.0.1', fields['email'], 'tentativa'])
    print('OK: contrato HTTP, campos, retorno HTML, transporte simulado, MIME, reenvio, duplicata e limite por IP.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--php', default='php')
    with TemporaryDirectory() as directory:
        validate(parser.parse_args().php, Path(directory))
