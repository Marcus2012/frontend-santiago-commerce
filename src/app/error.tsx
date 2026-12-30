"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="container-shell institutional-page"><p className="eyebrow">Intentémoslo otra vez</p><h1>No pudimos cargar esta página.</h1><p className="institutional-lead">Ocurrió un problema temporal. Puedes volver a intentarlo.</p><Button onClick={reset}>Volver a intentar</Button></section>; }
