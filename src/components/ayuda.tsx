"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { preguntar } from "@/app/cuenta-acciones";
import type { Respuesta } from "@/server/asistente";

type Mensaje = Respuesta & { mio?: boolean };
const sugerencias = ["Busco un cuaderno", "¿Qué ofertas hay?", "Próximos talleres", "¿Cómo compro?"];
const saludo: Mensaje = { texto: "Hola, soy el asistente de Color&Papel. ¿Qué necesitas?" };

export function Ayuda({ contacto }: { contacto: { texto: string; href: string }[] }) {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([saludo]);
  const [pendiente, iniciar] = useTransition();
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const abrir = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight });
  }, [mensajes, pendiente, abierto]);
  useEffect(() => {
    if (abierto) campo.current?.focus();
  }, [abierto]);

  function enviar(texto: string) {
    const t = texto.trim();
    if (!t || pendiente) return;
    setMensajes((m) => [...m, { texto: t, mio: true }]);
    iniciar(async () => {
      const r = await preguntar(t).catch(() => ({ texto: "No pude responder. Revisa tu conexión y prueba otra vez." }));
      setMensajes((m) => [...m, r]);
    });
  }
  function cerrar() {
    setAbierto(false);
    abrir.current?.focus();
  }

  return (
    <>
      <button
        ref={abrir}
        onClick={() => setAbierto(true)}
        aria-expanded={abierto}
        className={`boton fixed right-4 bottom-4 z-20 rounded-full bg-azul shadow-lg hover:bg-tinta ${abierto ? "invisible" : ""}`}
      >
        ¿Te ayudo?
      </button>
      {abierto ? (
        <section
          aria-label="Ayuda"
          onKeyDown={(e) => e.key === "Escape" && cerrar()}
          className="fixed inset-x-3 bottom-3 z-20 flex h-[min(560px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-lg border border-tinta/20 bg-white shadow-2xl sm:right-4 sm:left-auto sm:w-96"
        >
          <header className="flex items-center justify-between bg-azul py-1 pr-1 pl-4 text-white">
            <h2 className="text-lg">Ayuda</h2>
            <button onClick={cerrar} className="min-h-11 px-3 font-semibold hover:underline">
              Cerrar
            </button>
          </header>
          <div ref={lista} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {mensajes.map((m, i) => (
              <div key={i} className={`max-w-[88%] rounded-lg px-4 py-2.5 ${m.mio ? "ml-auto w-fit bg-tinta text-white" : "bg-papel"}`}>
                <p className="break-words">{m.texto}</p>
                {m.enlaces?.length ? (
                  <ul className="mt-2 space-y-2">
                    {m.enlaces.map((e) => (
                      <li key={e.href}>
                        <Link
                          href={e.href}
                          target={e.href.startsWith("https:") ? "_blank" : undefined}
                          className="block rounded-md bg-white px-3 py-2 hover:bg-celeste/50"
                        >
                          <span className="font-semibold text-azul">{e.texto}</span>
                          {e.detalle ? <span className="block text-sm text-gris">{e.detalle}</span> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            {pendiente ? <p className="text-sm text-gris">Buscando…</p> : null}
            {mensajes.length === 1 ? (
              <div className="flex flex-wrap gap-2">
                {sugerencias.map((s) => (
                  <button key={s} onClick={() => enviar(s)} className="min-h-11 rounded-full border border-azul px-4 text-sm font-semibold text-azul hover:bg-celeste/40">
                    {s}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {contacto.length > 0 ? (
            <p className="flex flex-wrap items-center gap-x-4 border-t border-linea px-4 text-sm">
              Hablar con una persona:
              {contacto.map((c) => (
                <a key={c.href} href={c.href} target="_blank" rel="noreferrer" className="enlace flex min-h-11 items-center">
                  {c.texto}
                </a>
              ))}
            </p>
          ) : null}
          <form
            className="flex gap-2 border-t border-linea p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!campo.current || pendiente) return;
              enviar(campo.current.value);
              campo.current.value = "";
            }}
          >
            <input ref={campo} aria-label="Tu pregunta" placeholder="Escribe tu pregunta" maxLength={300} className="campo min-w-0" />
            <button className="boton" disabled={pendiente}>
              Enviar
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
