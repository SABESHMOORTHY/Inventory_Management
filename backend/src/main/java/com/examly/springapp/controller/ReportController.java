package com.examly.springapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.service.ReportingService;

@RestController
@RequestMapping("/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportingService reportingService;

    @GetMapping("/stock")
    public ResponseEntity<?> getStockLevelReport() {
        return ResponseEntity.ok(reportingService.generateStockLevelReport());
    }

    @GetMapping("/sales")
    public ResponseEntity<?> getSalesReport() {
        return ResponseEntity.ok(reportingService.generateSalesReport());
    }

    @GetMapping("/purchase")
    public ResponseEntity<?> getPurchaseReport() {
        return ResponseEntity.ok(reportingService.generatePurchaseReport());
    }

    @GetMapping("/valuation")
    public ResponseEntity<?> getInventoryValuationReport() {
        return ResponseEntity.ok(reportingService.generateInventoryValuationReport());
    }

    @GetMapping(value = "/stock.csv", produces = "text/csv")
    public ResponseEntity<byte[]> downloadStockCsv() {
        byte[] data = reportingService.generateStockLevelCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=stock-level-report.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/sales.csv", produces = "text/csv")
    public ResponseEntity<byte[]> downloadSalesCsv() {
        byte[] data = reportingService.generateSalesCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sales-report.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/purchase.csv", produces = "text/csv")
    public ResponseEntity<byte[]> downloadPurchaseCsv() {
        byte[] data = reportingService.generatePurchaseCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=purchase-report.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/valuation.csv", produces = "text/csv")
    public ResponseEntity<byte[]> downloadValuationCsv() {
        byte[] data = reportingService.generateInventoryValuationCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=inventory-valuation-report.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/sales.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> downloadSalesExcel() {
        byte[] data = reportingService.generateSalesExcel();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sales-report.xlsx");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/purchase.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> downloadPurchaseExcel() {
        byte[] data = reportingService.generatePurchaseExcel();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=purchase-report.xlsx");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping(value = "/stock.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> downloadStockExcel() {
        byte[] data = reportingService.generateStockExcel();
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=stock-level-report.xlsx");
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

}
