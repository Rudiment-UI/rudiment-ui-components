import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { RudiFileUpload, type RudiFileRejection } from './FileUpload'
import { RudiTag } from '@/components/Tag/Tag'
import { RudiStack } from '@/layouts/Stack/Stack'
import { RudiCluster } from '@/layouts/Cluster/Cluster'
import { RudiText } from '@/typography/Text/Text'

const meta = {
  title: 'Components/Forms/FileUpload',
  component: RudiFileUpload,
  tags: ['autodocs', 'new'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '28rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A drop zone with a Browse button for choosing files. It only picks files: it checks type and size, then calls `onSelect` with the files that passed and `onReject` with those that did not. Your code uploads or stores the files and keeps the list. The Browse button makes the field usable without dragging.',
      },
    },
  },
  args: {
    label: 'Attachments',
    description: 'Any file type.',
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    description: { control: 'text', table: { category: 'Content' } },
    errorMessage: { control: 'text', table: { category: 'Content' } },
    dropLabel: { control: 'text', table: { category: 'Content' } },
    dropActiveLabel: { control: 'text', table: { category: 'Content' } },
    browseLabel: { control: 'text', table: { category: 'Content' } },
    children: { control: false, table: { category: 'Content' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    labelHidden: { control: 'boolean', table: { category: 'Appearance' } },
    acceptedFileTypes: { control: false, table: { category: 'State' } },
    allowsMultiple: { control: 'boolean', table: { category: 'State' } },
    maxSize: { control: 'number', table: { category: 'State' } },
    isRequired: { control: 'boolean', table: { category: 'State' } },
    isDisabled: { control: 'boolean', table: { category: 'State' } },
    onSelect: { action: 'selected', table: { category: 'Events' } },
    onReject: { action: 'rejected', table: { category: 'Events' } },
  },
} satisfies Meta<typeof RudiFileUpload>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Drag files onto the zone, or use the Browse button. The zone changes while files are over it. Change the props in the API reference below to try every option on this example.',
      },
    },
  },
}

export const LimitsAndTypes: Story = {
  name: 'Limits and accepted types',
  parameters: {
    docs: {
      description: {
        story:
          'Set `acceptedFileTypes` (MIME types, wildcards such as `image/*`, or extensions such as `.pdf`), `maxSize` in bytes and `allowsMultiple`. The checks run on dropped and browsed files alike, because browsers only use the list as a hint in the file picker. Say the limits in `description` so people see them before they choose.',
      },
    },
  },
  args: {
    label: 'Photos and receipts',
    description: 'Images or PDF, up to 2 MB each.',
    acceptedFileTypes: ['image/*', '.pdf'],
    maxSize: 2_000_000,
    allowsMultiple: true,
  },
}

const formatSize = (bytes: number) =>
  bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`

function rejectionMessage(rejections: RudiFileRejection[]) {
  const names = (reason: RudiFileRejection['reason']) =>
    rejections.filter((r) => r.reason === reason).map((r) => r.file.name).join(', ')
  return [
    names('type') && `Not an image or PDF: ${names('type')}.`,
    names('size') && `Over 2 MB: ${names('size')}.`,
    names('count') && `Only one file at a time: ${names('count')}.`,
  ]
    .filter(Boolean)
    .join(' ')
}

export const WithFileList: Story = {
  name: 'With a file list and errors',
  parameters: {
    docs: {
      description: {
        story:
          'The component keeps no list, so you decide how files look and what happens to them. Hold them in state, show each in a `RudiTag` with `dismissible` to remove it, and turn `onReject` into an `errorMessage`. Clear the error when new valid files arrive.',
      },
    },
  },
  render: (args) => {
    const [files, setFiles] = useState<File[]>([])
    const [error, setError] = useState<string | undefined>()
    return (
      <RudiStack space="group">
        <RudiFileUpload
          {...args}
          label="Photos and receipts"
          description="Images or PDF, up to 2 MB each."
          acceptedFileTypes={['image/*', '.pdf']}
          maxSize={2_000_000}
          allowsMultiple
          errorMessage={error}
          onSelect={(added) => {
            setFiles((prev) => [...prev, ...added])
            setError(undefined)
          }}
          onReject={(rejections) => setError(rejectionMessage(rejections))}
        />
        {files.length > 0 && (
          <RudiCluster space="inline" as="ul" aria-label="Selected files">
            {files.map((file, i) => (
              <li key={`${file.name}-${i}`} style={{ listStyle: 'none' }}>
                <RudiTag dismissible onDismiss={() => setFiles((prev) => prev.filter((_, j) => j !== i))}>
                  {`${file.name} (${formatSize(file.size)})`}
                </RudiTag>
              </li>
            ))}
          </RudiCluster>
        )}
        {files.length === 0 && <RudiText variant="caption" tone="subtle">No files yet.</RudiText>}
      </RudiStack>
    )
  },
}

export const SingleFile: Story = {
  name: 'Single file',
  parameters: {
    docs: {
      description: {
        story:
          'Leave `allowsMultiple` off for one file, such as a profile photo. If someone drops several, the first valid file is kept and the others come back through `onReject` with the reason `count`.',
      },
    },
  },
  args: {
    label: 'Profile photo',
    description: 'PNG or JPEG, up to 1 MB.',
    acceptedFileTypes: ['image/png', 'image/jpeg'],
    maxSize: 1_000_000,
    isRequired: true,
  },
}

export const States: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `errorMessage` to mark the field invalid, for example when a required file is missing on submit. Use `isDisabled` while an upload runs or when the field is not available.',
      },
    },
  },
  render: (args) => (
    <RudiStack space="group">
      <RudiFileUpload {...args} id="upload-error" label="Contract" isRequired errorMessage="Attach the signed contract." description={undefined} />
      <RudiFileUpload {...args} label="Contract (disabled)" isDisabled />
    </RudiStack>
  ),
}

export const CustomContent: Story = {
  name: 'Custom content and text',
  parameters: {
    docs: {
      description: {
        story:
          'Override `dropLabel`, `dropActiveLabel` and `browseLabel` to translate the zone, or pass `children` to replace the icon and prompt. The Browse button always stays, so the zone works without dragging. `labelHidden` hides the label when the layout already names the field.',
      },
    },
  },
  args: { labelHidden: true, label: 'Import CSV', acceptedFileTypes: ['.csv'], browseLabel: 'Choose a CSV file' },
  render: (args) => (
    <RudiFileUpload {...args}>
      <RudiText weight="medium">Import your contacts</RudiText>
      <RudiText variant="caption" tone="subtle">Drop a .csv file here, or choose one.</RudiText>
    </RudiFileUpload>
  ),
}
