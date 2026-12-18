import Link from 'next/link';

export default function NaoEncontrada() {
  return (
    <div className="miolo flex flex-col items-center gap-4 px-6 py-24 text-center">
      <span className="etiqueta text-laranja-claro">Erro 404</span>
      <h1 className="text-3xl font-semibold">Essa página não existe</h1>
      <p className="max-w-md text-areia">O endereço pode ter mudado ou ter sido digitado errado.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn bg-laranja text-noite">
          Voltar ao início
        </Link>
        <Link href="/jogos" className="btn btn-fantasma">
          Ver os jogos
        </Link>
      </div>
    </div>
  );
}
