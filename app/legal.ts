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

export const responsavel = {
  nome: process.env.NEXT_PUBLIC_RESPONSAVEL_NOME?.trim() || "Nilson da Silva Borges Netto",
  documentoRotulo: process.env.NEXT_PUBLIC_RESPONSAVEL_DOC_ROTULO?.trim() || "CPF",
  documento: process.env.NEXT_PUBLIC_RESPONSAVEL_DOC?.trim() || "058.972.055-40",
  email:
    process.env.NEXT_PUBLIC_RESPONSAVEL_EMAIL?.trim() || "maislimitemissao@gmail.com",
} as const;

/** Data da última revisão dos textos legais, exibida nas duas páginas. */
export const ultimaAtualizacao = "2 de agosto de 2026";

export const PRODUTO = "Missão Mais Limite";
export const PRECO_EXIBIDO = "R$ 39,90";
