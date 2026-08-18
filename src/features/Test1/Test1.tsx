import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useState } from 'react';
import type { DataTableType } from './Test1.type';
import { toast } from 'sonner';

const Test1 = () => {
  const [input, setInput] = useState<string>('');
  const [numberList, setNumberList] = useState<number[]>([]);
  const [commandData, setCommandData] = useState<DataTableType[]>([]);

  const clearInput = () => {
    setInput('');
  };

  const handleInputKeydown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key != 'Enter') return;

    const inputValue = (event.target as HTMLInputElement).value.trim();

    if (inputValue.match(/^\+\s+(\d+)\s+(-?\d+)$/)) {
      const parts = inputValue.split(/\s+/);
      const position = parseInt(parts[1], 10);
      const number = parseInt(parts[2], 10);

      if (position > numberList.length) {
        toast.error('Vị trí vượt quá độ dài danh sách');
        return;
      }

      handleAddCommand(inputValue, number, position);
      clearInput();
      return;
    }

    if (inputValue.match(/^\?\s+(\d+)\s+(\d+)$/)) {
      const parts = inputValue.split(/\s+/);
      const indexFrom = parseInt(parts[1], 10);
      const indexTo = parseInt(parts[2], 10);

      if (indexFrom < 1 || indexTo > numberList.length || indexFrom > indexTo) {
        toast.error('Khoảng chỉ mục không hợp lệ');
        return;
      }

      handleShowLowestCommand(inputValue, indexFrom - 1, indexTo - 1);
      clearInput();
      return;
    }

    toast.error('Yêu cầu không hợp lệ');
  };

  const handleAddCommand = (
    commandString: string,
    number: number,
    position: number,
  ) => {
    const newNumberList = numberList.slice();
    newNumberList.splice(position, 0, number);
    setNumberList(newNumberList);

    const newCommandData: DataTableType = {
      command: commandString,
      list: newNumberList,
    };
    setCommandData([...commandData, newCommandData]);
  };

  const handleShowLowestCommand = (
    commandString: string,
    indexFrom: number,
    indexTo: number,
  ) => {
    const findSection = numberList.slice(indexFrom, indexTo + 1);

    const minNumber = Math.min(...findSection);
    const newCommandData: DataTableType = {
      command: commandString,
      list: numberList,
      output: minNumber,
    };
    setCommandData([...commandData, newCommandData]);
  };

  return (
    <div className="flex flex-col gap-4 p-6" onKeyDown={handleInputKeydown}>
      <Input
        placeholder="Yêu cầu"
        className="max-w-sm"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Yêu cầu</TableHead>
            <TableHead>Danh sách</TableHead>
            <TableHead>Đưa ra</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ban đầu</TableCell>
            <TableCell>Rỗng</TableCell>
            <TableCell></TableCell>
          </TableRow>

          {commandData.map((data, index) => (
            <TableRow key={index}>
              <TableCell>{data.command}</TableCell>
              <TableCell>{data.list.join(', ')}</TableCell>
              <TableCell>{data.output ?? ''}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default Test1;
