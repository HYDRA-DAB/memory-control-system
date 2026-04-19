#include <algorithm>
#include <iomanip>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

// Split string by delimiter
vector<string> split(const string &s, char delimiter) {
  vector<string> tokens;
  string token;
  istringstream tokenStream(s);
  while (getline(tokenStream, token, delimiter)) {
    tokens.push_back(token);
  }
  return tokens;
}

// Convert hex string to integer
int hexToInt(const string &hex) { return stoi(hex, nullptr, 16); }

int main() {
  map<int, int> memory; // address -> byte value
  string line;
  string progName;
  int startAddr = 0;
  int progLength = 0;
  int execAddr = 0;

  // Read all lines from stdin
  vector<string> lines;
  while (getline(cin, line)) {
    if (!line.empty()) {
      lines.push_back(line);
    }
  }

  // Output JSON
  cout << "{" << endl;
  cout << "  \"log\": [" << endl;

  bool firstLog = true;
  auto addLog = [&](const string &type, const string &message) {
    if (!firstLog)
      cout << "," << endl;
    cout << "    {\"type\":\"" << type << "\",\"message\":\"" << message
         << "\"}";
    firstLog = false;
  };

  for (const auto &rawLine : lines) {
    vector<string> parts = split(rawLine, '^');
    if (parts.empty())
      continue;

    string recordType = parts[0];

    if (recordType == "H") {
      // Header Record
      progName = parts.size() > 1 ? parts[1] : "UNKNOWN";
      startAddr = parts.size() > 2 ? hexToInt(parts[2]) : 0;
      progLength = parts.size() > 3 ? hexToInt(parts[3]) : 0;

      stringstream msg;
      msg << "Header: " << progName << " | Start: 0x" << uppercase << hex
          << setfill('0') << setw(4) << startAddr << " | Length: 0x"
          << uppercase << hex << setfill('0') << setw(4) << progLength;
      addLog("header", msg.str());
    } else if (recordType == "T") {
      // Text Record
      int addr = parts.size() > 1 ? hexToInt(parts[1]) : 0;
      int recordLen = parts.size() > 2 ? hexToInt(parts[2]) : 0;

      stringstream msg1;
      msg1 << "Text Record @ 0x" << uppercase << hex << setfill('0') << setw(4)
           << addr << " | " << dec << recordLen << " bytes";
      addLog("text", msg1.str());

      int currentAddr = addr;
      for (size_t i = 3; i < parts.size(); i++) {
        const string &dataHex = parts[i];
        for (size_t j = 0; j + 1 < dataHex.length(); j += 2) {
          string byteStr = dataHex.substr(j, 2);
          int value = hexToInt(byteStr);
          memory[currentAddr] = value;
          currentAddr++;
        }
      }

      stringstream msg2;
      msg2 << "Loaded " << dec << (currentAddr - addr) << " bytes (0x"
           << uppercase << hex << setfill('0') << setw(4) << addr << " - 0x"
           << uppercase << hex << setfill('0') << setw(4) << (currentAddr - 1)
           << ")";
      addLog("info", msg2.str());
    } else if (recordType == "E") {
      execAddr = parts.size() > 1 ? hexToInt(parts[1]) : startAddr;

      stringstream msg;
      msg << "End Record | Execution starts at 0x" << uppercase << hex
          << setfill('0') << setw(4) << execAddr;
      addLog("end", msg.str());
    } else if (recordType == "M") {
      addLog("warning", "Modification record skipped (absolute loader)");
    }
  }

  stringstream finalMsg;
  finalMsg << "Loading complete - " << dec << memory.size()
           << " memory cells written";
  addLog("success", finalMsg.str());

  cout << endl << "  ]," << endl;

  // Output header info
  cout << "  \"header\": {" << endl;
  cout << "    \"name\": \"" << progName << "\"," << endl;
  cout << "    \"startAddr\": " << dec << startAddr << "," << endl;
  cout << "    \"length\": " << dec << progLength << "," << endl;
  cout << "    \"execAddr\": " << dec << execAddr << endl;
  cout << "  }," << endl;

  // Output memory map
  cout << "  \"memoryMap\": {" << endl;
  bool first = true;
  for (const auto &pair : memory) {
    if (!first)
      cout << "," << endl;
    cout << "    \"" << dec << pair.first << "\": " << pair.second;
    first = false;
  }
  cout << endl << "  }" << endl;
  cout << "}" << endl;

  return 0;
}
