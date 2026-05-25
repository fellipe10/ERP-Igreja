package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.LancamentoResponseDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;

@Service
public class ExportService {

    private static final String FORMAT_VALOR = "#,##0.00";

    public byte[] gerarExcelLancamentos(final String competencia, final List<LancamentoResponseDTO> dados) throws IOException {
        try (XSSFWorkbook wb = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            final Sheet sheet = wb.createSheet("Lançamentos " + competencia);
            sheet.setColumnWidth(0, 3000);  // Data
            sheet.setColumnWidth(1, 9000);  // Descrição
            sheet.setColumnWidth(2, 5000);  // Categoria
            sheet.setColumnWidth(3, 5000);  // Centro de Custo
            sheet.setColumnWidth(4, 4000);  // Forma Pagamento
            sheet.setColumnWidth(5, 3500);  // Tipo Documento
            sheet.setColumnWidth(6, 3000);  // Status
            sheet.setColumnWidth(7, 4000);  // Tipo
            sheet.setColumnWidth(8, 4000);  // Valor

            // ── Estilo título ──
            final CellStyle titleStyle = wb.createCellStyle();
            final Font titleFont = wb.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);

            // ── Estilo cabeçalho ──
            final CellStyle headerStyle = wb.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.INDIGO.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            final Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            // ── Estilo valor ──
            final DataFormat fmt = wb.createDataFormat();

            final CellStyle receitaStyle = wb.createCellStyle();
            receitaStyle.setDataFormat(fmt.getFormat(FORMAT_VALOR));
            final Font receitaFont = wb.createFont();
            receitaFont.setColor(IndexedColors.GREEN.getIndex());
            receitaFont.setBold(true);
            receitaStyle.setFont(receitaFont);

            final CellStyle despesaStyle = wb.createCellStyle();
            despesaStyle.setDataFormat(fmt.getFormat(FORMAT_VALOR));
            final Font despesaFont = wb.createFont();
            despesaFont.setColor(IndexedColors.RED.getIndex());
            despesaFont.setBold(true);
            despesaStyle.setFont(despesaFont);

            // ── Linha 0: Título ──
            final Row titleRow = sheet.createRow(0);
            final Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("Relatório de Lançamentos — " + competencia);
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 8));

            // ── Linha 2: Cabeçalhos ──
            final Row header = sheet.createRow(2);
            final String[] cols = {"Data", "Descrição", "Categoria", "Centro de Custo",
                             "Forma Pagamento", "Tipo Documento", "Status", "Tipo", "Valor (R$)"};
            for (int i = 0; i < cols.length; i++) {
                final Cell c = header.createCell(i);
                c.setCellValue(cols[i]);
                c.setCellStyle(headerStyle);
            }

            // ── Dados ──
            int rowNum = 3;
            BigDecimal totalReceitas = BigDecimal.ZERO;
            BigDecimal totalDespesas = BigDecimal.ZERO;

            for (final LancamentoResponseDTO l : dados) {
                final Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(l.getDataLancamento() != null ? l.getDataLancamento().toString() : "");
                row.createCell(1).setCellValue(l.getDescricao());
                row.createCell(2).setCellValue(l.getCategoriaNome());
                row.createCell(3).setCellValue(l.getCentroCustoNome() != null ? l.getCentroCustoNome() : "");
                row.createCell(4).setCellValue(l.getFormaPagamento() != null ? l.getFormaPagamento().name() : "");
                row.createCell(5).setCellValue(l.getTipoDocumento() != null ? l.getTipoDocumento().name() : "");
                row.createCell(6).setCellValue(l.getStatus() != null ? l.getStatus().name() : "");
                row.createCell(7).setCellValue(l.getTipo() != null ? l.getTipo().name() : "");

                final Cell valorCell = row.createCell(8);
                final double valor = l.getValor() != null ? l.getValor().doubleValue() : 0;
                valorCell.setCellValue(valor);

                if ("RECEITA".equals(l.getTipo() != null ? l.getTipo().name() : "")) {
                    valorCell.setCellStyle(receitaStyle);
                    totalReceitas = totalReceitas.add(l.getValor() != null ? l.getValor() : BigDecimal.ZERO);
                } else {
                    valorCell.setCellStyle(despesaStyle);
                    totalDespesas = totalDespesas.add(l.getValor() != null ? l.getValor() : BigDecimal.ZERO);
                }
            }

            // ── Totais ──
            rowNum++;
            final CellStyle totalStyle = wb.createCellStyle();
            final Font totalFont = wb.createFont();
            totalFont.setBold(true);
            totalStyle.setFont(totalFont);
            totalStyle.setBorderTop(BorderStyle.DOUBLE);
            totalStyle.setDataFormat(fmt.getFormat(FORMAT_VALOR));

            final Row totReceitas = sheet.createRow(rowNum++);
            totReceitas.createCell(7).setCellValue("Total Receitas:");
            totReceitas.getCell(7).setCellStyle(totalStyle);
            final Cell trVal = totReceitas.createCell(8);
            trVal.setCellValue(totalReceitas.doubleValue());
            trVal.setCellStyle(receitaStyle);

            final Row totDespesas = sheet.createRow(rowNum++);
            totDespesas.createCell(7).setCellValue("Total Despesas:");
            totDespesas.getCell(7).setCellStyle(totalStyle);
            final Cell tdVal = totDespesas.createCell(8);
            tdVal.setCellValue(totalDespesas.doubleValue());
            tdVal.setCellStyle(despesaStyle);

            final Row totSaldo = sheet.createRow(rowNum);
            totSaldo.createCell(7).setCellValue("Saldo:");
            totSaldo.getCell(7).setCellStyle(totalStyle);
            final Cell saldoVal = totSaldo.createCell(8);
            saldoVal.setCellValue(totalReceitas.subtract(totalDespesas).doubleValue());
            saldoVal.setCellStyle(totalStyle);

            wb.write(out);
            return out.toByteArray();
        }
    }
}
