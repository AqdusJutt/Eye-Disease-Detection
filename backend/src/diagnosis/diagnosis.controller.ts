import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DiagnosisService } from './diagnosis.service';
import { Response } from 'express';

@Controller('diagnosis')
export class DiagnosisController {
  constructor(private readonly diagnosisService: DiagnosisService) { }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: any, @Body() body: any) {
    // Body might contain patientName, etc., but for now we just process image to get results
    // The frontend will combine this with patient info for the report later
    const prediction = await this.diagnosisService.predict(file.buffer, file.originalname);
    return prediction;
  }

  @Post('report')
  @UseInterceptors(FileInterceptor('file'))
  async generateReport(@UploadedFile() file: any, @Body('data') dataString: string, @Res() res: any) {
    // dataString comes as stringified JSON from frontend because it is multipart
    const reportData = JSON.parse(dataString);
    const pdfBuffer = await this.diagnosisService.generateReport(file.buffer, file.originalname, reportData);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename=report.pdf',
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }
}
