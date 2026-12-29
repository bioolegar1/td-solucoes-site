// Stub da tarefa 1.0: só prova que a Vercel publica a função ao lado do site estático.
// A validação e o envio pelo Resend entram na tarefa 6.0.
export async function POST(_request: Request): Promise<Response> {
  return Response.json({ ok: true });
}
