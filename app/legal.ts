/**
 * Dados do responsável pelo produto.
 *
 * O Decreto 7.962/2013, art. 2º, I, obriga todo site de comércio eletrônico a
 * exibir o nome e o número de inscrição no CPF ou CNPJ do fornecedor. Por isso
 * o CPF aparece nas páginas legais: não é opcional para quem vende online.
 *
 * Tudo pode ser sobrescrito por variável de ambiente, para atualizar sem mexer
 * no código — em especial ao trocar o CPF por um CNPJ de MEI.
 */

/**
 * ATENÇÃO: preencher antes de rodar anúncios.
 *
 * O Decreto 7.962 exige o nome civil completo de quem vende com CPF. Sem ele as
 * páginas legais ficam incompletas para efeito de fiscalização. Defina
 * NEXT_PUBLIC_RESPONSAVEL_NOME na hospedagem ou troque o valor abaixo.
 */
const NOME_PADRAO = "[PREENCHER: nome civil completo do responsável]";

export const responsavel = {
  nome: process.env.NEXT_PUBLIC_RESPONSAVEL_NOME?.trim() || NOME_PADRAO,
  documentoRotulo: process.env.NEXT_PUBLIC_RESPONSAVEL_DOC_ROTULO?.trim() || "CPF",
  documento: process.env.NEXT_PUBLIC_RESPONSAVEL_DOC?.trim() || "058.972.055-40",
  email:
    process.env.NEXT_PUBLIC_RESPONSAVEL_EMAIL?.trim() || "ajmgconstrutora@gmail.com",
} as const;

export const nomeEstaPreenchido = responsavel.nome !== NOME_PADRAO;

/** Data da última revisão dos textos legais, exibida nas duas páginas. */
export const ultimaAtualizacao = "2 de agosto de 2026";

export const PRODUTO = "Missão Mais Limite";
export const PRECO_EXIBIDO = "R$ 39,90";
