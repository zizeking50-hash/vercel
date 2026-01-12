import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FAQ() {
    const faqs = [
        {
            question: "O que é a CredPix?",
            answer: "A CredPix é um correspondente bancário que conecta você a instituições financeiras parceiras, facilitando o acesso ao crédito mesmo para quem está negativado."
        },
        {
            question: "Por que preciso pagar uma caução de 25%?",
            answer: "A caução de 25% é uma garantia exigida pelas instituições financeiras para aprovar crédito para pessoas com score baixo ou negativadas. Este valor reduz o risco da operação e permite que mais pessoas tenham acesso ao crédito."
        },
        {
            question: "Quando recebo o valor do empréstimo?",
            answer: "Após a confirmação do pagamento da caução e validação dos documentos, o valor é transferido via PIX em até 30 minutos para a chave informada."
        },
        {
            question: "Posso solicitar empréstimo estando negativado?",
            answer: "Sim! Nosso modelo de garantia permite aprovar crédito mesmo para pessoas negativadas ou com score baixo."
        },
        {
            question: "Qual o prazo para começar a pagar as parcelas?",
            answer: "Você tem 90 dias de carência. A primeira parcela só vence 3 meses após a liberação do empréstimo."
        },
        {
            question: "Os dados do meu cartão estão seguros?",
            answer: "Sim. Todos os dados são criptografados e armazenados em ambiente seguro com certificação SSL 256 bits."
        },
        {
            question: "O que acontece se eu atrasar uma parcela?",
            answer: "Em caso de atraso, será cobrada multa de 2% sobre o valor da parcela mais juros de 1% ao mês. Após 30 dias de atraso, o nome pode ser inscrito nos órgãos de proteção ao crédito."
        },
        {
            question: "Posso quitar o empréstimo antecipadamente?",
            answer: "Sim, você pode quitar a qualquer momento. Entre em contato conosco para calcular o valor atualizado."
        },
        {
 