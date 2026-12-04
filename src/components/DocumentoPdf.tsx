"use client";

import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    marginTop: 20,
    marginBottom: 10,
    fontWeight: 'bold',
    borderBottom: '1px solid #000',
  },
  text: {
    fontSize: 12,
    lineHeight: 1.5,
    marginBottom: 10,
    textAlign: 'justify',
  },
});

export const DocumentoMaestroPDF = ({ data }: { data: any }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>Documento Maestro: {data.programaName}</Text>
      
      {Object.entries(data.sections).map(([title, content]: [string, any]) => (
        <View key={title} wrap={false}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.text}>{content}</Text>
        </View>
      ))}
    </Page>
  </Document>
);

export const DownloadPDFButton = ({ data, disabled }: { data: any, disabled: boolean }) => (
  <PDFDownloadLink
    document={<DocumentoMaestroPDF data={data} />}
    fileName={`Documento_Maestro_${data.programaName.replace(/\s+/g, '_')}.pdf`}
    className={`inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 ${disabled ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
  >
    {({ blob, url, loading, error }) =>
      loading ? 'Generando PDF...' : 'Descargar Documento PDF'
    }
  </PDFDownloadLink>
);
