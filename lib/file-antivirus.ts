/**
 * Knotiq Rugs - Upload Antivirus, Magic-Bytes & Threat Inspection Engine
 * 
 * Protects server and users against executable injection, polyglot files,
 * disguised malware, double extension attacks, and MIME-spoofing.
 */

import path from "path";

// Magic byte signatures for authorized trade document formats
export const FILE_SIGNATURES = {
  PDF: [0x25, 0x50, 0x44, 0x46], // %PDF-
  PNG: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // .PNG....
  JPEG: [0xff, 0xd8, 0xff], // Standard JPEG start of image
  WEBP_RIFF: [0x52, 0x49, 0x46, 0x46], // RIFF
};

// Known malicious executable signatures
export const EXECUTABLE_SIGNATURES = {
  WINDOWS_PE: [0x4d, 0x5a], // MZ header
  LINUX_ELF: [0x7f, 0x45, 0x4c, 0x46], // .ELF
  MACHO_32: [0xfe, 0xed, 0xfa, 0xce],
  MACHO_64: [0xfe, 0xed, 0xfa, 0xcf],
  JAVA_CLASS: [0xca, 0xfe, 0xba, 0xbe],
};

export const DANGEROUS_EXTENSIONS = new Set([
  "exe",
  "bat",
  "cmd",
  "sh",
  "ps1",
  "vbs",
  "js",
  "ts",
  "py",
  "php",
  "pl",
  "dll",
  "so",
  "dylib",
  "bin",
  "scr",
  "msi",
  "com",
  "pif",
  "hta",
  "cpl",
  "jar",
]);

export interface AntivirusScanResult {
  isSafe: boolean;
  detectedMimeType: string;
  cleanFileName: string;
  threatDetails?: string;
}

/**
 * Checks if a buffer begins with a given byte array.
 */
function bufferStartsWith(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) return false;
  for (let i = 0; i < bytes.length; i++) {
    if (buffer[i] !== bytes[i]) return false;
  }
  return true;
}

/**
 * Scans uploaded file buffer and filename for malware signatures, disguised executables, and script payloads.
 */
export function scanUploadBuffer(
  buffer: Buffer,
  originalFilename: string,
  declaredMimeType: string
): AntivirusScanResult {
  const cleanName = path.basename(originalFilename).replace(/[^a-zA-Z0-9._-]/g, "_");

  // 1. Check double extension attacks (e.g. "invoice.pdf.exe" or "spec.png.bat")
  const parts = cleanName.toLowerCase().split(".");
  if (parts.length > 2) {
    for (let i = 1; i < parts.length; i++) {
      if (DANGEROUS_EXTENSIONS.has(parts[i])) {
        return {
          isSafe: false,
          detectedMimeType: "application/x-executable",
          cleanFileName: cleanName,
          threatDetails: `Threat detected: Double extension executable disguise detected (.${parts[i]}).`,
        };
      }
    }
  }

  // 2. Check final extension
  const ext = parts.pop() || "";
  if (DANGEROUS_EXTENSIONS.has(ext)) {
    return {
      isSafe: false,
      detectedMimeType: "application/x-executable",
      cleanFileName: cleanName,
      threatDetails: `Threat detected: Direct executable file format (.${ext}) is prohibited.`,
    };
  }

  // 3. Inspect magic bytes for known executable binary headers
  if (bufferStartsWith(buffer, EXECUTABLE_SIGNATURES.WINDOWS_PE)) {
    return {
      isSafe: false,
      detectedMimeType: "application/x-dosexec",
      cleanFileName: cleanName,
      threatDetails: "Threat detected: Disguised Windows PE binary executable payload.",
    };
  }

  if (bufferStartsWith(buffer, EXECUTABLE_SIGNATURES.LINUX_ELF)) {
    return {
      isSafe: false,
      detectedMimeType: "application/x-executable",
      cleanFileName: cleanName,
      threatDetails: "Threat detected: Linux ELF binary payload.",
    };
  }

  if (bufferStartsWith(buffer, EXECUTABLE_SIGNATURES.JAVA_CLASS)) {
    return {
      isSafe: false,
      detectedMimeType: "application/java-vm",
      cleanFileName: cleanName,
      threatDetails: "Threat detected: Java bytecode class payload.",
    };
  }

  // 4. Inspect script payload injection in leading bytes
  const headerSlice = buffer.slice(0, 1024).toString("utf8").toLowerCase();
  if (
    headerSlice.includes("<?php") ||
    headerSlice.includes("<script") ||
    headerSlice.includes("#!/bin/") ||
    headerSlice.includes("eval(")
  ) {
    return {
      isSafe: false,
      detectedMimeType: "text/x-script",
      cleanFileName: cleanName,
      threatDetails: "Threat detected: Embedded script payload (<script, php, or shell directive).",
    };
  }

  // 5. Positive verification of genuine allowed file signatures
  let verifiedMime = "";

  if (bufferStartsWith(buffer, FILE_SIGNATURES.PDF)) {
    verifiedMime = "application/pdf";
  } else if (bufferStartsWith(buffer, FILE_SIGNATURES.PNG)) {
    verifiedMime = "image/png";
  } else if (bufferStartsWith(buffer, FILE_SIGNATURES.JPEG)) {
    verifiedMime = "image/jpeg";
  } else if (bufferStartsWith(buffer, FILE_SIGNATURES.WEBP_RIFF)) {
    // Check for "WEBP" at bytes 8-11
    if (buffer.length >= 12 && buffer.toString("utf8", 8, 12) === "WEBP") {
      verifiedMime = "image/webp";
    }
  }

  if (!verifiedMime) {
    return {
      isSafe: false,
      detectedMimeType: "application/octet-stream",
      cleanFileName: cleanName,
      threatDetails:
        "File signature mismatch: Uploaded file lacks verified PDF or Image (PNG/JPEG/WEBP) magic bytes.",
    };
  }

  return {
    isSafe: true,
    detectedMimeType: verifiedMime,
    cleanFileName: cleanName,
  };
}
