import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from 'src/user/dto/user-response.dto';


export class VerifyEnrolementResponseDto {
@ApiProperty({ example: 'User verification status updated successfully' })
  message: string;
  @ApiProperty({ example: { id: 1, email: 'john.doe@example.com', firstName: 'John', lastName: 'Doe', isVerified: true } })
  @ApiProperty({ type: () => UserResponseDto })
  user: UserResponseDto;
}
