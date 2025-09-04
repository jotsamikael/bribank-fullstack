import { ApiProperty } from '@nestjs/swagger';

export class CreateDeviceResponse {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'AID:19129336da3479c3' })
  appId: string;

  @ApiProperty({ example: '356528094032141' })
  serialnumber: string;

  @ApiProperty({ example: 'Samsung' })
  brand: string;

  @ApiProperty({ example: 'Galaxy S20' })
  model: string;

  

}
