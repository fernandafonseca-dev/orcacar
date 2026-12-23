import type { Pedido } from '@/types/supabase'

export async function notificarAdminWhatsApp(pedido: Pedido): Promise<void> {
  const numero = process.env.ADMIN_WHATSAPP
  if (!numero) return

  const texto = encodeURIComponent(
    `🔔 Novo pedido OrcaCar!\n\n` +
    `ID: ${pedido.id.slice(0, 8).toUpperCase()}\n` +
    `Cliente: ${pedido.nome_cliente}\n` +
    `Telefone: ${pedido.telefone}\n` +
    `Veículo: ${pedido.marca_veiculo} ${pedido.modelo_veiculo} ${pedido.ano_veiculo}\n` +
    (pedido.motor_veiculo ? `Motor: ${pedido.motor_veiculo}\n` : '') +
    (pedido.observacoes ? `Obs: ${pedido.observacoes}\n` : '') +
    `\nAcesse o painel para gerar o link de pagamento.`
  )

  // link clicável — abre WhatsApp Web/app com mensagem pré-preenchida
  const link = `https://wa.me/${numero}?text=${texto}`
  console.log('[Notificação Admin WhatsApp]', link)

  // TODO: integrar Evolution API para envio automático sem clicar no link
}
