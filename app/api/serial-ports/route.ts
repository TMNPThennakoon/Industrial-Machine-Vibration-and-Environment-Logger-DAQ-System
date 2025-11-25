import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
  try {
    // Detect COM ports on Windows
    if (process.platform === 'win32') {
      // Method 1: Use .NET SerialPort.GetPortNames() - Most reliable for all COM ports
      try {
        const { stdout } = await execAsync(
          'powershell -Command "[System.IO.Ports.SerialPort]::GetPortNames() | Sort-Object {[int]($_.ToString() -replace \'COM\', \'\')}"'
        );
        
        const ports = stdout
          .trim()
          .split(/[\r\n]+/)
          .map((port) => port.trim())
          .filter((port) => port.match(/^COM\d+$/))
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          console.log('Detected COM ports (.NET SerialPort):', ports);
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('.NET SerialPort detection failed:', error);
      }

      // Method 2: Use Get-WmiObject Win32_SerialPort (includes all COM ports)
      try {
        const { stdout } = await execAsync(
          'powershell -Command "Get-WmiObject Win32_SerialPort | Select-Object -ExpandProperty DeviceID | Sort-Object {[int]($_.ToString() -replace \'COM\', \'\')}"'
        );
        
        const ports = stdout
          .trim()
          .split(/[\r\n]+/)
          .map((port) => port.trim())
          .filter((port) => port.match(/^COM\d+$/))
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          console.log('Detected COM ports (WMI):', ports);
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('PowerShell COM port detection failed:', error);
      }
      
      // Method 3: Use Get-PnpDevice with better regex extraction
      try {
        const { stdout } = await execAsync(
          'powershell -Command "Get-PnpDevice -Class Ports | Where-Object {$_.FriendlyName -match \'COM\\d+\'} | ForEach-Object {if ($_.FriendlyName -match \'COM\\d+\') { $matches[0] }} | Sort-Object {[int]($_.ToString() -replace \'COM\', \'\')} | Select-Object -Unique"'
        );
        
        const ports = stdout
          .trim()
          .split(/[\r\n]+/)
          .map((port) => port.trim())
          .filter((port) => port.match(/^COM\d+$/))
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          console.log('Detected COM ports (PnpDevice):', ports);
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('Get-PnpDevice COM port detection failed:', error);
      }

      // Method 4: Query Windows Registry for COM ports
      try {
        const { stdout } = await execAsync(
          'powershell -Command "Get-ItemProperty \'HKLM:\\HARDWARE\\DEVICEMAP\\SERIALCOMM\' | Select-Object -ExpandProperty * | Where-Object {$_ -match \'^COM\\d+$\'} | Sort-Object {[int]($_.ToString() -replace \'COM\', \'\')} | Select-Object -Unique"'
        );
        
        const ports = stdout
          .trim()
          .split(/[\r\n]+/)
          .map((port) => port.trim())
          .filter((port) => port.match(/^COM\d+$/))
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          console.log('Detected COM ports (Registry):', ports);
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('Registry COM port detection failed:', error);
      }

      // Method 5: Try using mode command
      try {
        const { stdout } = await execAsync('mode');
        const portMatches = stdout.match(/COM\d+/g);
        if (portMatches) {
          const uniquePorts = [...new Set(portMatches)].sort((a, b) => {
            const numA = parseInt(a.replace('COM', ''));
            const numB = parseInt(b.replace('COM', ''));
            return numA - numB;
          });
          console.log('Detected COM ports (mode command):', uniquePorts);
          return NextResponse.json({ ports: uniquePorts });
        }
      } catch (error) {
        console.error('Mode command failed:', error);
      }
    }

    // For Linux/Mac, try different commands
    if (process.platform === 'linux') {
      try {
        const { stdout } = await execAsync('ls /dev/tty* | grep -E "(USB|ACM)"');
        const ports = stdout
          .trim()
          .split('\n')
          .map((port) => port.trim())
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('Linux port detection failed:', error);
      }
    }

    if (process.platform === 'darwin') {
      try {
        const { stdout } = await execAsync('ls /dev/cu.*');
        const ports = stdout
          .trim()
          .split('\n')
          .map((port) => port.trim())
          .filter((port) => port.length > 0);
        
        if (ports.length > 0) {
          return NextResponse.json({ ports });
        }
      } catch (error) {
        console.error('macOS port detection failed:', error);
      }
    }

    // Fallback: Return common COM ports (1-30) to include COM12 and higher ports
    const fallbackPorts: string[] = [];
    for (let i = 1; i <= 30; i++) {
      fallbackPorts.push(`COM${i}`);
    }
    
    console.log('Using fallback ports:', fallbackPorts.length, 'ports');
    return NextResponse.json({ ports: fallbackPorts });
  } catch (error) {
    console.error('Error detecting serial ports:', error);
    
    // Fallback: Return common COM ports (1-30) to include COM12 and higher ports
    const fallbackPorts: string[] = [];
    for (let i = 1; i <= 30; i++) {
      fallbackPorts.push(`COM${i}`);
    }
    
    console.log('Error fallback: Using', fallbackPorts.length, 'ports');
    return NextResponse.json({ ports: fallbackPorts });
  }
}

