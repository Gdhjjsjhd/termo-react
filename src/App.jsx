import React, { useEffect, useState } from 'react';
import './App.css';

const App = () => {
  const palavras = ['react', 'jogos', 'tempo', 'logia', 'vetor', 'crudo'];

  const [palavraAlvo, setPalavraAlvo] = useState('');
  const [tentativas, setTentativas] = useState(Array(6).fill(''));
  const [tentativaAtual, setTentativaAtual] = useState('');
  const [linhaAtual, setLinhaAtual] = useState(0);
  const [jogoAcabou, setJogoAcabou] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [letrasUsadas, setLetrasUsadas] = useState({});

  useEffect(() => {
    const palavraAleatoria = palavras[Math.floor(Math.random() * palavras.length)].toUpperCase();
    setPalavraAlvo(palavraAleatoria);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key;
      if (key === 'Enter') {
        lidarComTecla('ENTER');
      } else if (key === 'Backspace' || key === 'Delete') {
        lidarComTecla('DELETE');
      } else if (/^[a-zA-Z]$/.test(key)) {
        lidarComTecla(key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jogoAcabou, tentativaAtual, linhaAtual, tentativas]);

  useEffect(() => {
    const letras = {};

    tentativas.forEach((tentativa) => {
      if (!tentativa) return;

      tentativa.split('').forEach((letra, i) => {
        const status =
          palavraAlvo[i] === letra ? 'correto' : palavraAlvo.includes(letra) ? 'presente' : 'incorreto';

        if (letras[letra] === 'correto') return;
        if (letras[letra] === 'presente' && status === 'incorreto') return;
        letras[letra] = status;
      });
    });

    setLetrasUsadas(letras);
  }, [tentativas, palavraAlvo]);

  const exibirMensagem = (texto) => {
    setMensagem(texto);
    setTimeout(() => setMensagem(''), 2000);
  };

  const validarTentativa = () => {
    if (tentativaAtual.length !== 5) {
      exibirMensagem('A palavra precisa ter 5 letras');
      return;
    }

    const novasTentativas = [...tentativas];
    novasTentativas[linhaAtual] = tentativaAtual;
    setTentativas(novasTentativas);

    if (tentativaAtual === palavraAlvo) {
      setJogoAcabou(true);
      setMensagem('Parabéns! Você acertou a palavra!');
      return;
    }

    if (linhaAtual === 5) {
      setJogoAcabou(true);
      setMensagem(`Fim de jogo! A palavra era ${palavraAlvo}`);
      return;
    }

    setLinhaAtual((prev) => prev + 1);
    setTentativaAtual('');
  };

  const lidarComTecla = (key) => {
    if (jogoAcabou) return;

    if (key === 'ENTER') {
      validarTentativa();
    } else if (key === 'DELETE') {
      setTentativaAtual((prev) => prev.slice(0, -1));
    } else if (/^[A-Z]$/.test(key) && tentativaAtual.length < 5) {
      setTentativaAtual((prev) => prev + key);
    }
  };

  const getCellStatus = (letter, rowIndex, colIndex) => {
    if (!letter) return '';

    const tentativa = tentativas[rowIndex] || '';
    if (tentativa.length === 0 && rowIndex !== linhaAtual) return '';

    if (palavraAlvo[colIndex] === letter) return 'correto';
    if (palavraAlvo.includes(letter)) return 'presente';
    return 'incorreto';
  };

  const teclas = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  return (
    <div className="app">
      <header className="header">
        <h1>Piruzinho</h1>
        <p>Descubra a palavra em até 6 tentativas.</p>
      </header>

      <div className="board">
        {tentativas.map((tentativa, rowIndex) => {
          const display = rowIndex === linhaAtual ? tentativaAtual.padEnd(5) : tentativa.padEnd(5);
          return (
            <div key={rowIndex} className="row">
              {display.split('').map((letter, colIndex) => (
                <div key={colIndex} className={`cell ${getCellStatus(letter, rowIndex, colIndex)}`}>
                  {letter}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {mensagem && <div className="message">{mensagem}</div>}

      <div className="keyboard">
        {teclas.map((linha) => (
          <div key={linha} className="key-row">
            {linha.split('').map((key) => (
              <button
                key={key}
                type="button"
                className={`key ${letrasUsadas[key] || ''}`}
                onClick={() => lidarComTecla(key)}
              >
                {key}
              </button>
            ))}
          </div>
        ))}

        <div className="key-row bottom-row">
          <button type="button" className="key action" onClick={() => lidarComTecla('DELETE')}>
            Apagar
          </button>
          <button type="button" className="key action" onClick={() => lidarComTecla('ENTER')}>
            Enter
          </button>
        </div>
      </div>

      {jogoAcabou && <div className="final-text">A palavra era: <strong>{palavraAlvo}</strong></div>}
    </div>
  );
};

export default App;
