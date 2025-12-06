import { BadRequestException } from '@nestjs/common';

export function parseDateDDMMYYYY(input: string): string {
  if (typeof input !== 'string') {
    throw new BadRequestException({
      message: { startDate: 'format tanggal harus dd-mm-yyyy' },
    });
  }

  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(input);
  if (!match) {
    throw new BadRequestException({
      message: { startDate: 'format tanggal harus dd-mm-yyyy' },
    });
  }

  const dd = Number(match[1]);
  const mm = Number(match[2]);
  const yyyy = Number(match[3]);

  const date = new Date(Date.UTC(yyyy, mm - 1, dd));
  if (
    date.getUTCFullYear() !== yyyy ||
    date.getUTCMonth() !== mm - 1 ||
    date.getUTCDate() !== dd
  ) {
    throw new BadRequestException({
      message: { startDate: 'format tanggal harus dd-mm-yyyy' },
    });
  }

  return date.toISOString();
}
