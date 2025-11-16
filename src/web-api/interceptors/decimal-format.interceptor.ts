import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class DecimalFormatInterceptor implements NestInterceptor {
  // Fields that should be formatted as decimals
  private readonly decimalFields = [
    // Amount fields
    /*'amount', 'ppnAmount', 'pphAmount', 'amountAfterTax', 'uniqueAmount',
    'paymentAmount', 'requestAmount', 'feeAmount', 'retentionAmount',
    'finalAmount', 'totalAmount', 'totalAmountAfterTax', 'progressAmount',
    'proDepositAmount', 'totalPpnAmount', 'totalPphAmount',
    'depositBalanceAfterPPN', 'completedAmountAfterPPN', 'maxAmountAfterPPN',
    'balance', 'approvalProgressAmount',*/    

    // Percentage fields
    //'ppnPercentage', 'pphPercentage', 'retentionPercentage', 'feePercentage',
    //TODO: Enable ppnPercentage, pphPercentage, retentionPercentage, feePercentage    

    // Progress fields
    /*'progress', 'progressDecimal', 'progressPercentage',
    'approvalProgressPercentage', 'approvalProgressPercentageDecimal',
    'currentProgressPercentage',*/
    //TODO: Enable all progress fields

    // Geographic coordinates
    'locationLat', 'locationLatDecimal', 'locationLong', 'locationLongDecimal',

    // Building area
    //'buildingArea', 'buildingAreaDecimal'
  ];

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map(data => {
        // Store original send method
        const originalSend = response.send;
        const interceptorInstance = this;

        // Override send method to transform JSON
        response.send = function(body: any) {
          if (typeof body === 'string') {
            body = interceptorInstance.transformJsonString(body);
          }
          return originalSend.call(this, body);
        };

        return data;
      })
    );
  }

  private transformJsonString(jsonString: string): string {
    let transformedJson = jsonString;

    // Apply transformations for each field
    this.decimalFields.forEach(field => {
      // Escape field name for regex and match complete number value
      const escapedField = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Match: "fieldName": whole_number (not containing decimal point)
      const pattern = new RegExp(`"(${escapedField})":\\s*(\\d+)(?=\\s*[,}])`, 'g');

      transformedJson = transformedJson.replace(pattern, (match, fieldName, number) => {
        return `"${fieldName}": ${number}.0`;
      });
    });

    return transformedJson;
  }

}