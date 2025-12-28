import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import FormData from 'form-data';

@Injectable()
export class DiagnosisService {
  private readonly mlServiceUrl = 'http://127.0.0.1:8000';

  async predict(imageBuffer: Buffer, filename: string) {
    try {
      const formData = new FormData();
      formData.append('file', imageBuffer, filename);

      const response = await axios.post(`${this.mlServiceUrl}/predict`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
      });

      return response.data;
    } catch (error) {
      console.error('ML Service Error:', error);
      throw new InternalServerErrorException('Failed to process image with ML Service');
    }
  }

  async generateReport(fileBuffer: Buffer, filename: string, reportData: any) {
    try {
      const formData = new FormData();
      formData.append('file', fileBuffer, filename);
      // stringify the json data
      formData.append('data', JSON.stringify(reportData));

      const response = await axios.post(`${this.mlServiceUrl}/generate-report`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        responseType: 'arraybuffer',
      });
      return response.data;
    } catch (error: any) {
      console.error('ML Service Report Error:', error.response?.data || error.message);
      throw new InternalServerErrorException(error.response?.data?.detail || 'Failed to generate report');
    }
  }
}
